/**
 * Normalized metadata describing a Discord author participating in a thread.
 */
export type Author = {
  id: string;
  username: string;
  avatarUrl?: string;
};

/**
 * Canonical representation of a Discord thread tracked by Roundhouse.
 */
export type Thread = {
  id: string;
  parentId?: string;
  title: string;
  createdAt: string;
  messageCount: number;
  latestMessage?: Message;
  status: Status;
  priority: Priority;
  topic: Topic;
};

/**
 * Normalized message payload stored and consumed by Roundhouse services.
 */
export type Message = {
  id: string;
  threadId: string;
  content: string;
  createdAt: string;
  isBot: boolean;
  author: Author;
};

type DiscordLikeUser = {
  id: string;
  username: string;
  bot?: boolean | null;
  avatarURL: () => string | null | undefined;
};

/**
 * Subset of the Discord.js message shape that can be adapted into a Roundhouse message.
 */
export type DiscordLikeMessage = {
  id: string;
  channelID: string;
  content?: string | null;
  timestamp: number | string | Date;
  author: DiscordLikeUser;
};

const toAuthor = (m: DiscordLikeMessage): Author => ({
  avatarUrl: m.author.avatarURL() ?? undefined,
  id: m.author.id,
  username: m.author.username
});

/**
 * Converts a Discord-like gateway message into the normalized Roundhouse message structure.
 *
 * @param m - The raw Discord message payload received from Discord.js.
 * @returns The normalized message entity used across the application.
 */
export const toMessage = (m: DiscordLikeMessage): Message => ({
  author: toAuthor(m),
  content: m.content ?? "",
  createdAt: new Date(m.timestamp).toISOString(),
  id: m.id,
  isBot: Boolean(m.author.bot),
  threadId: m.channelID
});

/**
 * Priority levels used to triage threads within Roundhouse.
 */
export enum Priority {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
  URGENT = "URGENT"
}

/**
 * Workflow statuses that describe the lifecycle of a support thread.
 */
export enum Status {
  NEW = "NEW",
  TRIAGED = "TRIAGED",
  IN_PROGRESS = "IN_PROGRESS",
  RESOLVED = "RESOLVED",
  CLOSED = "CLOSED"
}

/**
 * Supported topics that categorize the subject matter of a thread.
 */
export enum Topic {
  FEEDBACK = "FEEDBACK",
  COMMUNITY = "COMMUNITY",
  TEMPLATES = "TEMPLATES",
  QUESTIONS = "QUESTIONS",
  PRIVACY = "PRIVACY",
  ABUSE = "ABUSE",
  BUG_BOUNTY = "BUG_BOUNTY",
  BILLING = "BILLING"
}
