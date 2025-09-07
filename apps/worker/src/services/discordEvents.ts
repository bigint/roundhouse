import { EventEmitter } from "node:events";
import { DiscordEvent } from "@roundhouse/data/constants";
import { toMessage } from "@roundhouse/data/discord";
import { type AppEvent, toThread } from "@roundhouse/data/events";
import { isAllowedParentId } from "@roundhouse/data/utils";
import type { Channel, Message as DjsMessage, ThreadChannel } from "discord.js";
import { ChannelType } from "discord.js";
import { adaptDjsMessage } from "@/services/adaptMessage";
import { getDiscordClient } from "@/services/discordClient";

const threadParentIdCache = new Map<string, string | null>();
const eventBus = new EventEmitter();
eventBus.setMaxListeners(0);

let isEventBusInitialized = false;

const getOrFetchThreadParentId = async (
  threadId: string
): Promise<string | null | undefined> => {
  if (threadParentIdCache.has(threadId)) {
    return threadParentIdCache.get(threadId) ?? null;
  }

  try {
    const client = await getDiscordClient();
    const channel = (await client.channels.fetch(threadId)) as Channel | null;
    if (
      !channel ||
      !(
        channel.type === ChannelType.PublicThread ||
        channel.type === ChannelType.PrivateThread ||
        channel.type === ChannelType.AnnouncementThread
      )
    ) {
      threadParentIdCache.set(threadId, null);
      return null;
    }
    const threadChannel = channel as ThreadChannel;
    threadParentIdCache.set(threadId, threadChannel.parentId ?? null);
    return threadChannel.parentId ?? null;
  } catch {
    threadParentIdCache.set(threadId, null);
    return null;
  }
};

const onDiscordThreadCreate = async (thread: ThreadChannel) => {
  try {
    const parentId = thread.parentId ?? null;
    if (!isAllowedParentId(parentId)) {
      return;
    }
    threadParentIdCache.set(thread.id, parentId);
    eventBus.emit("event", {
      thread: toThread({
        id: thread.id,
        name: thread.name,
        parentID: parentId
      }),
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
    threadParentIdCache.delete(thread.id);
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
    const parentId = await getOrFetchThreadParentId(message.channelId);
    if (!isAllowedParentId(parentId)) {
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
    const threadParentId = await getOrFetchThreadParentId(channelId);
    if (!isAllowedParentId(threadParentId)) {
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
    const channelId = updatedMessage.channelId as string | undefined;
    if (!channelId) {
      return;
    }

    let threadParentId: string | null | undefined =
      threadParentIdCache.get(channelId) ?? undefined;
    if (typeof threadParentId === "undefined")
      threadParentId = await getOrFetchThreadParentId(channelId);
    if (!isAllowedParentId(threadParentId)) {
      return;
    }
    const adapted = adaptDjsMessage(updatedMessage, channelId);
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
