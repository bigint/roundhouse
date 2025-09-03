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

export type AuthMeResponse = { user: Author | null };
export type SuccessResponse = { success: true };
export type MessagesResponse = { messages: Message[] };
export type MessageResponse = { message: Message };
export type ThreadsResponse = { threads: Thread[]; nextCursor: string | null };
export type SendMessageRequest = { content: string };
