import { EventEmitter } from "node:events";
import { DiscordEvent } from "@roundhouse/data/constants";
import { toMessage } from "@roundhouse/data/discord";
import { type AppEvent, toThread } from "@roundhouse/data/events";
import { isAllowedParentId } from "@roundhouse/data/utils";
import type {
  Channel,
  Message as DjsMessage,
  ThreadChannel,
  Typing
} from "discord.js";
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
    if (!channel || !("isThread" in channel) || !(channel as any).isThread()) {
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
    if (!isAllowedParentId(parentId)) return;
    threadParentIdCache.set(thread.id, parentId);
    eventBus.emit("event", {
      thread: toThread({
        id: thread.id,
        name: thread.name,
        parentID: parentId
      } as any),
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
    const parentId = (thread as any).parentId ?? null;
    if (!isAllowedParentId(parentId)) return;
    threadParentIdCache.delete(thread.id);
    eventBus.emit("event", {
      threadId: thread.id,
      type: DiscordEvent.ThreadDelete
    } satisfies AppEvent);
  } catch {
    console.error(`[WORKER] Error deleting thread ${(thread as any).id}`);
  }
};

const onDiscordMessageCreate = async (message: DjsMessage) => {
  try {
    const channel = message.channel;
    if (!channel || !("isThread" in channel) || !(channel as any).isThread())
      return;
    const parentId = (channel as ThreadChannel).parentId ?? null;
    threadParentIdCache.set(message.channelId, parentId);
    if (!isAllowedParentId(parentId)) return;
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
    const channelId = (message as any).channelId as string | undefined;
    if (!channelId) return;
    const threadParentId = await getOrFetchThreadParentId(channelId);
    if (!isAllowedParentId(threadParentId)) return;
    eventBus.emit("event", {
      messageId: message.id,
      threadId: channelId,
      type: DiscordEvent.MessageDelete
    } satisfies AppEvent);
  } catch {
    console.error(`[WORKER] Error deleting message ${message.id}`);
  }
};

const onDiscordMessageUpdate = async (_: any, updatedMessage: DjsMessage) => {
  try {
    const channelId = (updatedMessage as any).channelId as string | undefined;
    if (!channelId) return;

    let threadParentId: string | null | undefined =
      threadParentIdCache.get(channelId) ?? undefined;
    if (typeof threadParentId === "undefined")
      threadParentId = await getOrFetchThreadParentId(channelId);
    if (!isAllowedParentId(threadParentId)) return;
    const adapted = adaptDjsMessage(updatedMessage, channelId);
    eventBus.emit("event", {
      message: toMessage(adapted),
      type: DiscordEvent.MessageUpdate
    } satisfies AppEvent);
  } catch {
    console.error(`[WORKER] Error updating message ${updatedMessage.id}`);
  }
};

const onDiscordTypingStart = async (typing: Typing) => {
  try {
    const channel = typing.channel;
    if (!channel || !("isThread" in channel) || !(channel as any).isThread())
      return;
    const threadId = channel.id;
    const parentId = (channel as ThreadChannel).parentId ?? null;
    threadParentIdCache.set(threadId, parentId);
    if (!isAllowedParentId(parentId)) return;

  const user = typing.user as any;
  // Derive avatar URL from Discord.js User object if available
  const avatarUrl: string | undefined =
    (typeof user.displayAvatarURL === "function" && user.displayAvatarURL()) ||
    (typeof user.avatarURL === "function" && user.avatarURL()) ||
    undefined;
  eventBus.emit("event", {
    type: DiscordEvent.TypingStart,
    typing: {
      expiresInMs: 5000,
      threadId,
      user: {
        id: user.id,
        username: user.username ?? "Unknown",
        avatarUrl
      }
    }
  } satisfies AppEvent);
  } catch {}
};

const getDiscordEventBus = async (): Promise<EventEmitter> => {
  if (isEventBusInitialized) return eventBus;
  const client = await getDiscordClient();
  client.on(DiscordEvent.ThreadCreate, onDiscordThreadCreate);
  client.on(DiscordEvent.ThreadDelete, onDiscordThreadDelete);
  client.on(DiscordEvent.MessageCreate, onDiscordMessageCreate);
  client.on(DiscordEvent.MessageDelete, onDiscordMessageDelete);
  client.on(DiscordEvent.MessageUpdate, onDiscordMessageUpdate);
  client.on(DiscordEvent.TypingStart, onDiscordTypingStart);
  isEventBusInitialized = true;
  return eventBus;
};

export default getDiscordEventBus;
