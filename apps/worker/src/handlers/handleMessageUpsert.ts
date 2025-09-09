import type { DiscordEvent } from "@roundhouse/data/constants";
import type { AppEvent } from "@roundhouse/data/events";
import { prisma } from "@roundhouse/db";
import { publish as publishToRedis } from "@roundhouse/redis";
import { getDiscordClient } from "@/services/discordClient";

type MessageCreateEvent = Extract<
  AppEvent,
  { type: DiscordEvent.MessageCreate | DiscordEvent.MessageUpdate }
>;

export const handleMessageUpsert = async (evt: MessageCreateEvent) => {
  const m = evt.message;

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
    .catch(() => {
      console.error(`[WORKER] Failed to upsert thread: ${m.threadId}`);
    });

  console.info(`[WORKER] Thread upserted: ${m.threadId}`);

  const existingThread = await prisma.thread.findUnique({
    where: { id: m.threadId }
  });

  try {
    const needsThreadUpdate =
      !existingThread || existingThread.title === "Unknown";

    if (needsThreadUpdate) {
      const client = await getDiscordClient();
      const channel = await client.channels.fetch(m.threadId);
      if (channel && "isThread" in channel && channel.isThread()) {
        const threadChannel = channel;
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

  await prisma
    .$transaction([
      prisma.author.upsert({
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
      }),
      prisma.message.upsert({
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
      }),
      prisma.thread.update({
        data: { updatedAt: new Date() },
        where: { id: m.threadId }
      })
    ])
    .catch((e) => {
      console.error(`[WORKER] Failed to upsert author and message: ${m.id}`, e);
    });

  console.info(
    `[WORKER] author and message upserted: ${m.id} - ${m.author.id}`
  );
  await publishToRedis(evt);
};
