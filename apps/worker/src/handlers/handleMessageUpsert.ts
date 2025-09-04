import { DiscordEvent } from "@roundhouse/data/constants";
import type { AppEvent } from "@roundhouse/data/events";
import { prisma } from "@roundhouse/db";
import { publish as publishToRedis } from "@roundhouse/redis";
import type { ThreadChannel } from "discord.js";
import { getDiscordClient } from "@/services/discordClient";

type MessageCreateEvent = Extract<
  AppEvent,
  { type: DiscordEvent.MessageCreate | DiscordEvent.MessageUpdate }
>;

export const handleMessageUpsert = async (evt: MessageCreateEvent) => {
  const m = evt.message;

  const existingThread = await prisma.thread.findUnique({
    select: { createdAt: true, id: true, parentId: true, title: true },
    where: { id: m.threadId }
  });
  const isNewThread = !existingThread;
  await prisma.thread
    .upsert({
      create: {
        createdAt: new Date(),
        id: m.threadId,
        parentId: null,
        title: "Unknown"
      },
      update: {},
      where: { id: m.threadId }
    })
    .catch(() => {});
  console.info(`[WORKER] Thread upserted: ${m.threadId}`);

  try {
    const existing = await prisma.thread.findUnique({
      select: { parentId: true, title: true },
      where: { id: m.threadId }
    });
    const needsUpdate = !existing || existing.title === "Unknown";
    if (needsUpdate) {
      const client = await getDiscordClient();
      const channel = await client.channels.fetch(m.threadId);
      if (channel && "isThread" in channel && channel.isThread()) {
        const threadChannel = channel as ThreadChannel;
        const title = threadChannel.name ?? "Untitled";
        const parentId = threadChannel.parentId ?? null;
        await prisma.thread.update({
          data: { parentId, title },
          where: { id: m.threadId }
        });
        console.info(
          `[WORKER] Thread metadata backfilled: ${m.threadId} -> ${title}`
        );
      }
    }
  } catch {}

  if (isNewThread) {
    const current = await prisma.thread.findUnique({
      select: { createdAt: true, parentId: true, title: true },
      where: { id: m.threadId }
    });
    await publishToRedis({
      thread: {
        createdAt: (current?.createdAt ?? new Date()).toISOString(),
        id: m.threadId,
        parentId: current?.parentId ?? null,
        title: current?.title ?? "Unknown"
      },
      type: DiscordEvent.ThreadCreate
    });
  }

  await prisma.author.upsert({
    create: {
      avatarUrl: m.author.avatarUrl ?? null,
      id: m.author.id,
      username: m.author.username
    },
    update: {
      avatarUrl: m.author.avatarUrl ?? null,
      username: m.author.username
    },
    where: { id: m.author.id }
  });
  console.info(`[WORKER] Author upserted: ${m.author.id}`);

  await prisma.message.upsert({
    create: {
      authorId: m.author.id,
      content: m.content,
      createdAt: new Date(m.createdAt),
      id: m.id,
      isBot: m.isBot,
      threadId: m.threadId
    },
    update: {
      content: m.content,
      isBot: m.isBot
    },
    where: { id: m.id }
  });
  console.info(`[WORKER] Message upserted: ${m.id}`);
  await publishToRedis(evt);
};
