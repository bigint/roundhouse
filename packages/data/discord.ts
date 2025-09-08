export type Author = {
  id: string;
  username: string;
  avatarUrl?: string;
};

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

export const toMessage = (m: DiscordLikeMessage): Message => ({
  author: toAuthor(m),
  content: m.content ?? "",
  createdAt: new Date(m.timestamp).toISOString(),
  id: m.id,
  isBot: Boolean(m.author.bot),
  threadId: m.channelID
});

export enum Priority {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
  URGENT = "URGENT"
}

export enum Status {
  NEW = "NEW",
  TRIAGED = "TRIAGED",
  IN_PROGRESS = "IN_PROGRESS",
  RESOLVED = "RESOLVED",
  CLOSED = "CLOSED"
}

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
