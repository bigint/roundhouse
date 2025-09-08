import { EventEmitter } from "node:events";
import { DiscordEvent } from "@roundhouse/data/constants";
import { toMessage } from "@roundhouse/data/discord";
import { type AppEvent, toThread } from "@roundhouse/data/events";
import { isAllowedParentId } from "@roundhouse/data/utils";
import type { Message as DjsMessage, ThreadChannel } from "discord.js";
import { adaptDjsMessage } from "@/services/adaptMessage";
import { getDiscordClient } from "@/services/discordClient";

const eventBus = new EventEmitter();
eventBus.setMaxListeners(0);

let isEventBusInitialized = false;

const isAllowedThreadChannelId = async (threadId: string): Promise<boolean> => {
  try {
    const client = await getDiscordClient();
    const channel = await client.channels.fetch(threadId);
    if (channel && "isThread" in channel && channel.isThread()) {
      const parentId = (channel as ThreadChannel).parentId ?? null;
      return isAllowedParentId(parentId);
    }
  } catch {}
  return false;
};

const onDiscordThreadCreate = async (thread: ThreadChannel) => {
  try {
    const parentID = thread.parentId ?? null;
    if (!isAllowedParentId(parentID)) {
      return;
    }

    const { id, name } = thread;
    eventBus.emit("event", {
      thread: toThread({ id, name, parentID }),
      type: DiscordEvent.ThreadCreate
    } satisfies AppEvent);
  } catch {
    console.error(`[WORKER] Error creating thread ${thread.id}`);
  }
};

const onDiscordThreadDelete = (
  thread: ThreadChannel | { id: string; parentId?: string | null }
) => {
  try {
    const parentId = "parentId" in thread ? (thread.parentId ?? null) : null;
    if (!isAllowedParentId(parentId)) {
      return;
    }

    eventBus.emit("event", {
      threadId: thread.id,
      type: DiscordEvent.ThreadDelete
    } satisfies AppEvent);
  } catch {
    console.error(`[WORKER] Error deleting thread ${thread.id}`);
  }
};

const onDiscordMessageCreate = async (message: DjsMessage) => {
  try {
    if (!(await isAllowedThreadChannelId(message.channelId))) {
      return;
    }

    const adapted = adaptDjsMessage(message);
    eventBus.emit("event", {
      message: toMessage(adapted),
      type: DiscordEvent.MessageCreate
    } satisfies AppEvent);
  } catch {
    console.error(`[WORKER] Error creating message ${message.id}`);
  }
};

const onDiscordMessageDelete = async (
  message: DjsMessage | { id: string; channelId?: string }
) => {
  try {
    const channelId = "channelId" in message ? message.channelId : undefined;
    if (!channelId) {
      return;
    }

    if (!(await isAllowedThreadChannelId(channelId))) {
      return;
    }

    eventBus.emit("event", {
      messageId: message.id,
      threadId: channelId,
      type: DiscordEvent.MessageDelete
    } satisfies AppEvent);
  } catch {
    console.error(`[WORKER] Error deleting message ${message.id}`);
  }
};

const onDiscordMessageUpdate = async (
  _: unknown,
  updatedMessage: DjsMessage
) => {
  try {
    if (!(await isAllowedThreadChannelId(updatedMessage.channelId))) {
      return;
    }

    const adapted = adaptDjsMessage(updatedMessage);
    eventBus.emit("event", {
      message: toMessage(adapted),
      type: DiscordEvent.MessageUpdate
    } satisfies AppEvent);
  } catch {
    console.error(`[WORKER] Error updating message ${updatedMessage.id}`);
  }
};

const getDiscordEventBus = async (): Promise<EventEmitter> => {
  if (isEventBusInitialized) {
    return eventBus;
  }
  const client = await getDiscordClient();
  client.on(DiscordEvent.ThreadCreate, onDiscordThreadCreate);
  client.on(DiscordEvent.ThreadDelete, onDiscordThreadDelete);
  client.on(DiscordEvent.MessageCreate, onDiscordMessageCreate);
  client.on(DiscordEvent.MessageDelete, onDiscordMessageDelete);
  client.on(DiscordEvent.MessageUpdate, onDiscordMessageUpdate);

  isEventBusInitialized = true;
  return eventBus;
};

export default getDiscordEventBus;
