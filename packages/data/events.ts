import type { DiscordEvent, RoundhouseEvent } from "./constants";
import type { Message, Thread } from "./discord";
import { Priority, Status, Topic } from "./discord";

/**
 * Union of events emitted by the application, spanning Discord and internal updates.
 */
export type AppEvent =
  | { type: DiscordEvent.ThreadCreate; thread: Thread }
  | { type: DiscordEvent.ThreadDelete; threadId: string }
  | { type: DiscordEvent.MessageCreate; message: Message }
  | { type: DiscordEvent.MessageUpdate; message: Message }
  | { type: DiscordEvent.MessageDelete; messageId: string; threadId: string }
  // App-internal events (non-Discord): thread metadata changed
  | { type: RoundhouseEvent.ThreadUpdate; thread: Thread };

type DiscordLikeThreadChannel = {
  id: string;
  name?: string | null;
  parentID?: string | null;
};

/**
 * Adapts a Discord thread channel into the normalized Roundhouse thread representation.
 *
 * @param ch - Raw Discord channel metadata representing the thread.
 * @param createdAt - Optional creation date to use when the channel lacks one.
 * @returns The normalized thread entity ready for storage or broadcasting.
 */
export const toThread = (
  ch: DiscordLikeThreadChannel,
  createdAt: Date = new Date()
): Thread => ({
  createdAt: createdAt.toISOString(),
  id: ch.id,
  messageCount: 0,
  parentId: ch.parentID ?? undefined,
  priority: Priority.MEDIUM,
  status: Status.NEW,
  title: ch.name ?? "Untitled",
  topic: Topic.QUESTIONS
});
