import type { DiscordEvent } from "@roundhouse/data/constants";
import type { AppEvent } from "@roundhouse/data/events";
import { prisma } from "@roundhouse/db";
import { publish as publishToRedis } from "@roundhouse/redis";

export const handleThreadCreate = async (
  evt: Extract<AppEvent, { type: DiscordEvent.ThreadCreate }>
) => {
  await prisma.thread
    .upsert({
      create: {
        createdAt: new Date(evt.thread.createdAt),
        id: evt.thread.id,
        parentId: evt.thread.parentId ?? null,
        title: evt.thread.title
      },
      update: {
        parentId: evt.thread.parentId ?? null,
        title: evt.thread.title
      },
      where: { id: evt.thread.id }
    })
    .catch(() => {});
  console.info(`[WORKER] Thread created: ${evt.thread.id}`);
  await publishToRedis(evt);
};
