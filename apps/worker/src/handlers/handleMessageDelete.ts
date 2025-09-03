import type { DiscordEvent } from "@roundhouse/data/constants";
import type { AppEvent } from "@roundhouse/data/events";
import { prisma } from "@roundhouse/db";
import { publish as publishToRedis } from "@roundhouse/redis";

export const handleMessageDelete = async (
  evt: Extract<AppEvent, { type: DiscordEvent.MessageDelete }>
) => {
  await prisma.message.delete({ where: { id: evt.messageId } }).catch(() => {});
  console.info(`[WORKER] Message deleted: ${evt.messageId}`);
  await publishToRedis(evt);
};
