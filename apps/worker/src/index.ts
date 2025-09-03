import { DiscordEvent } from "@roundhouse/data/constants";
import type { AppEvent } from "@roundhouse/data/events";
import { prisma } from "@roundhouse/db";
import getDiscordEventBus from "@/services/discordEvents";
import { handleMessageDelete } from "./handlers/handleMessageDelete";
import { handleMessageUpsert } from "./handlers/handleMessageUpsert";
import { handleThreadCreate } from "./handlers/handleThreadCreate";
import { handleThreadDelete } from "./handlers/handleThreadDelete";
import { handleTypingStart } from "./handlers/handleTypingStart";

const handleEvent = async (evt: AppEvent) => {
  try {
    switch (evt.type) {
      case DiscordEvent.ThreadCreate:
        await handleThreadCreate(evt);
        break;
      case DiscordEvent.ThreadDelete:
        await handleThreadDelete(evt);
        break;
      case DiscordEvent.MessageDelete:
        await handleMessageDelete(evt);
        break;
      case DiscordEvent.MessageCreate:
      case DiscordEvent.MessageUpdate:
        await handleMessageUpsert(evt);
        break;
      case DiscordEvent.TypingStart:
        await handleTypingStart(evt);
        break;
      default:
        break;
    }
  } catch (e) {
    console.error("[WORKER] Failed to persist event", evt, e);
  }
};

const main = async () => {
  console.info("[WORKER] Starting Discord event worker...");
  await prisma.$connect();
  const bus = await getDiscordEventBus();
  bus.on("event", (evt: AppEvent) => {
    handleEvent(evt).catch((e) =>
      console.error("[WORKER] handleEvent error", e)
    );
  });
  console.info("[WORKER] Event bus subscribed and ready");
};

main().catch((e) => {
  console.error("[WORKER] Fatal error", e);
  process.exit(1);
});
