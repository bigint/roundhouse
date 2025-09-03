import { DiscordEvent } from "@roundhouse/data/constants";
import type {
  Message as AppMessage,
  Thread as AppThread,
  Author
} from "@roundhouse/data/discord";
import { isAllowedParentId } from "@roundhouse/data/utils";
import { prisma } from "@roundhouse/db";
import { getDiscordClient } from "@/services/discordClient";
import getRealtimeEventBus from "@/services/realtimeEvents";
import { builder } from "./builder";

// Scalars & Enums
const DiscordEventEnum = builder.enumType(DiscordEvent, {
  name: "DiscordEvent"
});

// Objects
const AuthorRef = builder.objectRef<Author>("Author");
AuthorRef.implement({
  fields: (t) => ({
    avatarUrl: t.exposeString("avatarUrl", { nullable: true }),
    id: t.exposeID("id"),
    username: t.exposeString("username")
  })
});

const MessageRef = builder.objectRef<AppMessage>("Message");
MessageRef.implement({
  fields: (t) => ({
    author: t.field({ resolve: (m) => m.author, type: AuthorRef }),
    content: t.exposeString("content"),
    createdAt: t.exposeString("createdAt"),
    id: t.exposeID("id"),
    isBot: t.exposeBoolean("isBot"),
    threadId: t.exposeID("threadId")
  })
});

const ThreadRef = builder.objectRef<AppThread>("Thread");
ThreadRef.implement({
  fields: (t) => ({
    createdAt: t.exposeString("createdAt"),
    id: t.exposeID("id"),
    latestMessage: t.field({
      nullable: true,
      resolve: (r) => r.latestMessage ?? null,
      type: MessageRef
    }),
    messageCount: t.exposeInt("messageCount"),
    parentId: t.exposeString("parentId", { nullable: true }),
    title: t.exposeString("title")
  })
});

const ThreadsPageRef = builder.objectRef<{
  threads: AppThread[];
  nextCursor: string | null;
}>("ThreadsPage");
ThreadsPageRef.implement({
  fields: (t) => ({
    nextCursor: t.exposeString("nextCursor", { nullable: true }),
    threads: t.field({ resolve: (r) => r.threads, type: [ThreadRef] })
  })
});

// Root Query
builder.queryFields((t) => ({
  me: t.field({
    nullable: true,
    resolve: (_root, _args, ctx) => ctx.user,
    type: AuthorRef
  }),
  messages: t.field({
    args: { threadId: t.arg.id({ required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.user) throw new Error("Unauthorized");
      const messages = await prisma.message.findMany({
        include: { author: true },
        orderBy: { createdAt: "asc" },
        take: 100,
        where: { threadId: String(args.threadId) }
      });
      return messages as unknown as AppMessage[];
    },
    smartSubscription: true,
    subscribe: (subs, _root, args) => {
      subs.register(`messages:${String(args.threadId)}`);
    },
    type: [MessageRef]
  }),
  threads: t.field({
    args: { cursor: t.arg.string({ required: false }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.user) throw new Error("Unauthorized");
      const cursor = args.cursor ?? undefined;
      const take = 20;
      const threads = await prisma.thread.findMany({
        cursor: cursor ? { id: cursor } : undefined,
        include: {
          _count: { select: { messages: true } },
          messages: {
            include: { author: true },
            orderBy: { createdAt: "desc" },
            take: 1
          }
        },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip: cursor ? 1 : 0,
        take
      });

      return {
        nextCursor:
          threads.length === take
            ? (threads[threads.length - 1]?.id ?? null)
            : null,
        threads: threads.map(({ _count, messages, parentId, ...rest }) => ({
          ...rest,
          latestMessage: messages[0] ?? undefined,
          messageCount: _count.messages ?? 0,
          parentId: parentId ?? undefined
        })) as unknown as AppThread[]
      } as { threads: AppThread[]; nextCursor: string | null };
    },
    smartSubscription: true,
    subscribe: (subs) => {
      subs.register("threads");
    },
    type: ThreadsPageRef
  })
}));

// Root Mutation
builder.mutationFields((t) => ({
  deleteMessage: t.field({
    args: {
      messageId: t.arg.id({ required: true }),
      threadId: t.arg.id({ required: true })
    },
    resolve: async (_root, args, ctx) => {
      if (!ctx.user) throw new Error("Unauthorized");
      const client = await getDiscordClient();
      await client.rest.channels.deleteMessage(
        String(args.threadId),
        String(args.messageId)
      );
      return true;
    },
    type: "Boolean"
  }),
  sendMessage: t.field({
    args: {
      content: t.arg.string({ required: true }),
      threadId: t.arg.id({ required: true })
    },
    resolve: async (_root, args, ctx) => {
      if (!ctx.user) throw new Error("Unauthorized");
      const id = String(args.threadId);
      const content = args.content;
      const client = await getDiscordClient();
      // Allowed parent check
      const channel = (await client.rest.channels.get(id)) as any; // APIThreadChannel
      const parentId: string | null = channel?.parent_id ?? null;
      if (!isAllowedParentId(parentId)) {
        throw new Error("Thread not in allowed parent");
      }
      const apiMsg = (await client.rest.channels.createMessage(id, {
        content
      })) as any; // APIMessage
      const message: AppMessage = {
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
      };
      return message;
    },
    type: MessageRef
  })
}));

// Event payloads and subscription
type TypingPayload = { threadId: string; user: Author; expiresInMs?: number };

const TypingRef = builder.objectRef<TypingPayload>("Typing");
TypingRef.implement({
  fields: (t) => ({
    expiresInMs: t.exposeInt("expiresInMs", { nullable: true }),
    threadId: t.exposeString("threadId"),
    user: t.field({ resolve: (r) => r.user, type: AuthorRef })
  })
});

const AppEventThreadCreateRef = builder.objectRef<{
  type: DiscordEvent;
  thread: AppThread;
}>("ThreadCreateEvent");
AppEventThreadCreateRef.implement({
  fields: (t) => ({
    thread: t.field({ resolve: (r) => r.thread, type: ThreadRef }),
    type: t.field({ resolve: (r) => r.type, type: DiscordEventEnum })
  })
});

const AppEventThreadDeleteRef = builder.objectRef<{
  type: DiscordEvent;
  threadId: string;
}>("ThreadDeleteEvent");
AppEventThreadDeleteRef.implement({
  fields: (t) => ({
    threadId: t.exposeID("threadId"),
    type: t.field({ resolve: (r) => r.type, type: DiscordEventEnum })
  })
});

const AppEventMessageRef = builder.objectRef<{
  type: DiscordEvent;
  message: AppMessage;
}>("MessageEvent");
AppEventMessageRef.implement({
  fields: (t) => ({
    message: t.field({ resolve: (r) => r.message, type: MessageRef }),
    type: t.field({ resolve: (r) => r.type, type: DiscordEventEnum })
  })
});

const AppEventMessageDeleteRef = builder.objectRef<{
  type: DiscordEvent;
  messageId: string;
  threadId: string;
}>("MessageDeleteEvent");
AppEventMessageDeleteRef.implement({
  fields: (t) => ({
    messageId: t.exposeID("messageId"),
    threadId: t.exposeID("threadId"),
    type: t.field({ resolve: (r) => r.type, type: DiscordEventEnum })
  })
});

const AppEventTypingRef = builder.objectRef<{
  type: DiscordEvent;
  typing: TypingPayload;
}>("TypingEvent");
AppEventTypingRef.implement({
  fields: (t) => ({
    type: t.field({ resolve: (r) => r.type, type: DiscordEventEnum }),
    typing: t.field({ resolve: (r) => r.typing, type: TypingRef })
  })
});

const AppEventUnion = builder.unionType("AppEvent", {
  resolveType: (value) => {
    switch ((value as any).type) {
      case DiscordEvent.ThreadCreate:
        return AppEventThreadCreateRef;
      case DiscordEvent.ThreadDelete:
        return AppEventThreadDeleteRef;
      case DiscordEvent.MessageCreate:
      case DiscordEvent.MessageUpdate:
        return AppEventMessageRef;
      case DiscordEvent.MessageDelete:
        return AppEventMessageDeleteRef;
      case DiscordEvent.TypingStart:
        return AppEventTypingRef;
      default:
        return null as any;
    }
  },
  types: [
    AppEventThreadCreateRef,
    AppEventThreadDeleteRef,
    AppEventMessageRef,
    AppEventMessageDeleteRef,
    AppEventTypingRef
  ] as const
});

function createAsyncIterator<T>(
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
        return Promise.resolve({ done: true, value: undefined as any });
      };

      return { next, return: returnFn } as AsyncIterator<T>;
    }
  } as AsyncIterable<T>;
}

builder.subscriptionFields((t) => ({
  appEvent: t.field({
    resolve: (payload) => payload as any,
    subscribe: async (_root, _args, ctx) => {
      if (!ctx.user) throw new Error("Unauthorized");
      const bus = await getRealtimeEventBus();
      type Event =
        | { type: DiscordEvent.ThreadCreate; thread: AppThread }
        | { type: DiscordEvent.ThreadDelete; threadId: string }
        | { type: DiscordEvent.MessageCreate; message: AppMessage }
        | { type: DiscordEvent.MessageUpdate; message: AppMessage }
        | {
            type: DiscordEvent.MessageDelete;
            messageId: string;
            threadId: string;
          }
        | { type: DiscordEvent.TypingStart; typing: TypingPayload };

      return createAsyncIterator<Event>(
        (handler) => bus.on("event", handler as any),
        (handler) => bus.off("event", handler as any)
      );
    },
    type: AppEventUnion
  })
}));

export const schema = builder.toSchema({});
