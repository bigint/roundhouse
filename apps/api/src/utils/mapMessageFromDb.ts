import type { Message } from "@roundhouse/data/discord";

const mapAuthorFromDb = (
  a: { id: string; username: string; avatarUrl: string | null } | null
) => ({
  avatarUrl: a?.avatarUrl ?? undefined,
  id: a?.id ?? "",
  username: a?.username ?? ""
});

const mapMessageFromDb = (m: {
  id: string;
  threadId: string;
  content: string;
  createdAt: Date;
  isBot: boolean | null;
  author: { id: string; username: string; avatarUrl: string | null } | null;
}): Message => ({
  author: mapAuthorFromDb(m.author),
  content: m.content,
  createdAt: m.createdAt.toISOString(),
  id: m.id,
  isBot: Boolean(m.isBot),
  threadId: m.threadId
});

export default mapMessageFromDb;
