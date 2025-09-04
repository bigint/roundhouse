import { DiscordEvent } from "@roundhouse/data/constants";
import type {
  Author,
  Message,
  SuccessResponse,
  Thread
} from "@roundhouse/data/discord";
import { builder } from "./builder";

export const DiscordEventEnum = builder.enumType(DiscordEvent, {
  name: "DiscordEvent"
});

export const AuthorRef = builder.objectRef<Author>("Author").implement({
  fields: (t) => ({
    avatarUrl: t.exposeString("avatarUrl", { nullable: true }),
    id: t.exposeID("id"),
    username: t.exposeString("username")
  })
});

export const MessageRef = builder.objectRef<Message>("Message").implement({
  fields: (t) => ({
    author: t.field({ resolve: (m) => m.author, type: AuthorRef }),
    content: t.exposeString("content"),
    createdAt: t.exposeString("createdAt"),
    id: t.exposeID("id"),
    isBot: t.exposeBoolean("isBot"),
    threadId: t.exposeID("threadId")
  })
});

export const ThreadRef = builder.objectRef<Thread>("Thread").implement({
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

export const ThreadsPageRef = builder
  .objectRef<{
    threads: Thread[];
    nextCursor: string | null;
  }>("ThreadsPage")
  .implement({
    fields: (t) => ({
      nextCursor: t.exposeString("nextCursor", { nullable: true }),
      threads: t.field({ resolve: (r) => r.threads, type: [ThreadRef] })
    })
  });

export const SuccessRef = builder
  .objectRef<SuccessResponse>("Success")
  .implement({
    fields: (t) => ({ success: t.exposeBoolean("success") })
  });
