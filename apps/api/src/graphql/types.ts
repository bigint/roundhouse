import { DiscordEvent } from "@roundhouse/data/constants";
import type { Author, Message, Thread } from "@roundhouse/data/discord";
import { Priority, Status, Topic } from "@roundhouse/data/discord";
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

export const PriorityEnum = builder.enumType(Priority, { name: "Priority" });
export const StatusEnum = builder.enumType(Status, { name: "Status" });
export const TopicEnum = builder.enumType(Topic, { name: "Topic" });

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
    priority: t.field({ resolve: (r) => r.priority, type: PriorityEnum }),
    status: t.field({ resolve: (r) => r.status, type: StatusEnum }),
    title: t.exposeString("title"),
    topic: t.field({ resolve: (r) => r.topic, type: TopicEnum })
  })
});

export const ThreadsPageRef = builder
  .objectRef<{
    items: Thread[];
    cursor: string | null;
  }>("ThreadsPage")
  .implement({
    fields: (t) => ({
      cursor: t.exposeString("cursor", { nullable: true }),
      items: t.field({ resolve: (r) => r.items, type: [ThreadRef] })
    })
  });
