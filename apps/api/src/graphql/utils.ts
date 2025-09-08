import type { Author, Message } from "@roundhouse/data/discord";

export const ensureAuth = (ctx: { user: Author | null }) => {
  if (!ctx.user) {
    throw new Error("Unauthorized");
  }
  return ctx.user;
};

const mapAuthorFromDb = (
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
}): Message => ({
  author: mapAuthorFromDb(m.author),
  content: m.content,
  createdAt: m.createdAt.toISOString(),
  id: m.id,
  isBot: Boolean(m.isBot),
  threadId: m.threadId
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
        if (next) {
          next({ done: false, value });
        } else queue.push(value);
      };

      add(handler);

      const next = () =>
        new Promise<IteratorResult<T>>((resolve) => {
          const value = queue.shift();
          if (value !== undefined) {
            resolve({ done: false, value });
          } else pending.push(resolve);
        });

      const returnFn = () => {
        remove(handler);
        return Promise.resolve({ done: true } as IteratorReturnResult<T>);
      };

      return { next, return: returnFn } as AsyncIterator<T>;
    }
  } as AsyncIterable<T>;
}
