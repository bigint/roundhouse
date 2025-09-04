import { DiscordEvent } from "@roundhouse/data/constants";
import type { Message, Thread } from "@roundhouse/data/discord";
import type { AppEvent } from "@roundhouse/data/events";
import { builder } from "./builder";
import { DiscordEventEnum, MessageRef, ThreadRef } from "./types";

const AppEventThreadCreateRef = builder
  .objectRef<{
    type: DiscordEvent;
    thread: Thread;
  }>("ThreadCreateEvent")
  .implement({
    fields: (t) => ({
      thread: t.field({ resolve: (r) => r.thread, type: ThreadRef }),
      type: t.field({ resolve: (r) => r.type, type: DiscordEventEnum })
    })
  });

const AppEventThreadDeleteRef = builder
  .objectRef<{
    type: DiscordEvent;
    threadId: string;
  }>("ThreadDeleteEvent")
  .implement({
    fields: (t) => ({
      threadId: t.exposeID("threadId"),
      type: t.field({ resolve: (r) => r.type, type: DiscordEventEnum })
    })
  });

const AppEventMessageRef = builder
  .objectRef<{
    type: DiscordEvent;
    message: Message;
  }>("MessageCreateEvent")
  .implement({
    fields: (t) => ({
      message: t.field({ resolve: (r) => r.message, type: MessageRef }),
      type: t.field({ resolve: (r) => r.type, type: DiscordEventEnum })
    })
  });

const AppEventMessageDeleteRef = builder
  .objectRef<{
    type: DiscordEvent;
    messageId: string;
    threadId: string;
  }>("MessageDeleteEvent")
  .implement({
    fields: (t) => ({
      messageId: t.exposeID("messageId"),
      threadId: t.exposeID("threadId"),
      type: t.field({ resolve: (r) => r.type, type: DiscordEventEnum })
    })
  });

export const AppEventUnion = builder.unionType("AppEvent", {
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
