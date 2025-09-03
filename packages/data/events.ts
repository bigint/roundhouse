import type { DiscordEvent } from "./constants";
import type { Author, Message, Thread } from "./discord";

export type AppEvent =
  | { type: DiscordEvent.ThreadCreate; thread: Thread }
  | { type: DiscordEvent.ThreadDelete; threadId: string }
  | { type: DiscordEvent.MessageCreate; message: Message }
  | { type: DiscordEvent.MessageUpdate; message: Message }
  | { type: DiscordEvent.MessageDelete; messageId: string; threadId: string }
  | {
      type: DiscordEvent.TypingStart;
      typing: { threadId: string; user: Author; expiresInMs?: number };
    };

type DiscordLikeThreadChannel = {
  id: string;
  name?: string | null;
  parentID?: string | null;
};

export const toThread = (
  ch: DiscordLikeThreadChannel,
  createdAt: Date = new Date()
): Thread => ({
  createdAt: createdAt.toISOString(),
  id: ch.id,
  messageCount: 0,
  parentId: ch.parentID ?? undefined,
  title: ch.name ?? "Untitled"
});
