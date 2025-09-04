import type { Message as AppMessage, Author } from "@roundhouse/data/discord";
import type { APIMessage } from "discord-api-types/v10";

export const ensureAuth = (ctx: { user: Author | null }) => {
  if (!ctx.user) throw new Error("Unauthorized");
  return ctx.user;
};

export const mapAuthorFromDb = (
  a: { id: string; username: string; avatarUrl: string | null } | null
) => ({
  avatarUrl: a?.avatarUrl ?? undefined,
  id: a?.id ?? "",
  username: a?.username ?? ""
});

export const mapMessageFromDb = (m: {
  id: string;
  threadId: string;
  content: string;
  createdAt: Date;
  isBot: boolean | null;
  author: { id: string; username: string; avatarUrl: string | null } | null;
}): AppMessage => ({
  author: mapAuthorFromDb(m.author),
  content: m.content,
  createdAt: m.createdAt.toISOString(),
  id: m.id,
  isBot: Boolean(m.isBot),
  threadId: m.threadId
});

export const mapMessageFromApi = (apiMsg: APIMessage): AppMessage => ({
  author: {
    avatarUrl: apiMsg.author?.avatar
      ? `https://cdn.discordapp.com/avatars/${apiMsg.author.id}/${apiMsg.author.avatar}.png`
      : undefined,
    id: apiMsg.author.id,
    username: apiMsg.author.username
  },
  content: apiMsg.content ?? "",
  createdAt: new Date(apiMsg.timestamp).toISOString(),
  id: apiMsg.id,
  isBot: Boolean(apiMsg.author?.bot),
  threadId: apiMsg.channel_id
});

export function createAsyncIterator<T>(
  add: (handler: (value: T) => void) => void,
  remove: (handler: (value: T) => void) => void
) {
  return {
    [Symbol.asyncIterator]() {
      const queue: T[] = [];
      const pending: ((value: IteratorResult<T>) => void)[] = [];

      const handler = (value: T) => {
        const next = pending.shift();
        if (next) next({ done: false, value });
        else queue.push(value);
      };

      add(handler);

      const next = () =>
        new Promise<IteratorResult<T>>((resolve) => {
          const value = queue.shift();
          if (value !== undefined) resolve({ done: false, value });
          else pending.push(resolve);
        });

      const returnFn = () => {
        remove(handler);
        return Promise.resolve({ done: true } as IteratorReturnResult<T>);
      };

      return { next, return: returnFn } as AsyncIterator<T>;
    }
  } as AsyncIterable<T>;
}
