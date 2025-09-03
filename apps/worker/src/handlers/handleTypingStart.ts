import type { DiscordEvent } from "@roundhouse/data/constants";
import type { AppEvent } from "@roundhouse/data/events";
import { publish as publishToRedis } from "@roundhouse/redis";

type TypingStartEvent = Extract<AppEvent, { type: DiscordEvent.TypingStart }>;

export const handleTypingStart = async (evt: TypingStartEvent) => {
  await publishToRedis(evt);
};
