import type { DiscordEvent } from "@roundhouse/data/constants";
import type { AppEvent } from "@roundhouse/data/events";
import { prisma } from "@roundhouse/db";
import { publish as publishToRedis } from "@roundhouse/redis";

export const handleThreadDelete = async (
  evt: Extract<AppEvent, { type: DiscordEvent.ThreadDelete }>
) => {
  await prisma.thread.delete({ where: { id: evt.threadId } }).catch(() => {});
  console.info(`[WORKER] Thread deleted: ${evt.threadId}`);
  await publishToRedis(evt);
};
