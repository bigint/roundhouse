import { DiscordEvent } from "@roundhouse/data/constants";
import type {
  Message as AppMessage,
  Thread as AppThread,
  Author
} from "@roundhouse/data/discord";
import type { AppEvent } from "@roundhouse/data/events";
import { isAllowedParentId } from "@roundhouse/data/utils";
import { prisma } from "@roundhouse/db";
import { getDiscordClient } from "@/services/discordClient";
import getRealtimeEventBus from "@/services/realtimeEvents";
import { builder } from "./builder";

const DiscordEventEnum = builder.enumType(DiscordEvent, {
  name: "DiscordEvent"
});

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
      const rows = await prisma.message.findMany({
        include: { author: true },
        orderBy: { createdAt: "asc" },
        take: 100,
        where: { threadId: String(args.threadId) }
      });
      const messages: AppMessage[] = rows.map((m) => ({
        author: {
          avatarUrl: m.author?.avatarUrl ?? undefined,
          id: m.author?.id ?? "",
          username: m.author?.username ?? ""
        },
        content: m.content,
        createdAt: m.createdAt.toISOString(),
        id: m.id,
        isBot: Boolean(m.isBot),
        threadId: m.threadId
      }));
      return messages;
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

      const mapped: AppThread[] = threads.map(
        ({ _count, messages, parentId, ...rest }) => ({
          createdAt: rest.createdAt.toISOString(),
          id: rest.id,
          latestMessage: messages[0]
            ? {
                author: {
                  avatarUrl: messages[0].author?.avatarUrl ?? undefined,
                  id: messages[0].author?.id ?? "",
                  username: messages[0].author?.username ?? ""
                },
                content: messages[0].content,
                createdAt: messages[0].createdAt.toISOString(),
                id: messages[0].id,
                isBot: Boolean(messages[0].isBot),
                threadId: messages[0].threadId
              }
            : undefined,
          messageCount: _count.messages ?? 0,
          parentId: parentId ?? undefined,
          title: rest.title
        })
      );

      return {
        nextCursor:
          threads.length === take
            ? (threads[threads.length - 1]?.id ?? null)
            : null,
        threads: mapped
      } satisfies { threads: AppThread[]; nextCursor: string | null };
    },
    smartSubscription: true,
    subscribe: (subs) => {
      subs.register("threads");
    },
    type: ThreadsPageRef
  })
}));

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
      const channel = await client.rest.channels.get(id);
      const parentId: string | null =
        "parent_id" in channel && channel.parent_id != null
          ? String(channel.parent_id)
          : null;
      if (!isAllowedParentId(parentId)) {
        throw new Error("Thread not in allowed parent");
      }
      const apiMsg = await client.rest.channels.createMessage(id, { content });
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

const AppEventUnion = builder.unionType("AppEvent", {
  resolveType: (value: AppEvent | unknown) => {
    const v = value as AppEvent;
    switch (v.type) {
      case DiscordEvent.ThreadCreate:
        return AppEventThreadCreateRef;
      case DiscordEvent.ThreadDelete:
        return AppEventThreadDeleteRef;
      case DiscordEvent.MessageCreate:
      case DiscordEvent.MessageUpdate:
        return AppEventMessageRef;
      case DiscordEvent.MessageDelete:
        return AppEventMessageDeleteRef;
      default:
        return null;
    }
  },
  types: [
    AppEventThreadCreateRef,
    AppEventThreadDeleteRef,
    AppEventMessageRef,
    AppEventMessageDeleteRef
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
        return Promise.resolve({ done: true } as IteratorReturnResult<T>);
      };

      return { next, return: returnFn } as AsyncIterator<T>;
    }
  } as AsyncIterable<T>;
}

builder.subscriptionFields((t) => ({
  appEvent: t.field({
    resolve: (
      payload:
        | { type: DiscordEvent.ThreadCreate; thread: AppThread }
        | { type: DiscordEvent.ThreadDelete; threadId: string }
        | { type: DiscordEvent.MessageCreate; message: AppMessage }
        | { type: DiscordEvent.MessageUpdate; message: AppMessage }
        | {
            type: DiscordEvent.MessageDelete;
            messageId: string;
            threadId: string;
          }
    ) => payload,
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
          };

      return createAsyncIterator<Event>(
        (handler) => bus.on("event", handler),
        (handler) => bus.off("event", handler)
      );
    },
    type: AppEventUnion
  })
}));

export const schema = builder.toSchema({});
