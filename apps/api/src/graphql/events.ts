import { DiscordEvent, RoundhouseEvent } from "@roundhouse/data/constants";
import type { Message, Thread } from "@roundhouse/data/discord";
import type { AppEvent } from "@roundhouse/data/events";
import { builder } from "./builder";
import { MessageRef, ThreadRef } from "./types";

const AppEventThreadCreateRef = builder
  .objectRef<{
    thread: Thread;
  }>("ThreadCreateEvent")
  .implement({
    fields: (t) => ({
      thread: t.field({ resolve: (r) => r.thread, type: ThreadRef })
    })
  });

const AppEventThreadDeleteRef = builder
  .objectRef<{
    threadId: string;
  }>("ThreadDeleteEvent")
  .implement({
    fields: (t) => ({
      threadId: t.exposeID("threadId")
    })
  });

const AppEventMessageCreateRef = builder
  .objectRef<{
    message: Message;
  }>("MessageCreateEvent")
  .implement({
    fields: (t) => ({
      message: t.field({ resolve: (r) => r.message, type: MessageRef })
    })
  });

const AppEventMessageUpdateRef = builder
  .objectRef<{
    message: Message;
  }>("MessageUpdateEvent")
  .implement({
    fields: (t) => ({
      message: t.field({ resolve: (r) => r.message, type: MessageRef })
    })
  });

const AppEventMessageDeleteRef = builder
  .objectRef<{
    messageId: string;
    threadId: string;
  }>("MessageDeleteEvent")
  .implement({
    fields: (t) => ({
      messageId: t.exposeID("messageId"),
      threadId: t.exposeID("threadId")
    })
  });

const AppEventThreadUpdateRef = builder
  .objectRef<{
    thread: Thread;
  }>("ThreadUpdateEvent")
  .implement({
    fields: (t) => ({
      thread: t.field({ resolve: (r) => r.thread, type: ThreadRef })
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
        return AppEventMessageCreateRef;
      case DiscordEvent.MessageUpdate:
        return AppEventMessageUpdateRef;
      case DiscordEvent.MessageDelete:
        return AppEventMessageDeleteRef;
      case RoundhouseEvent.ThreadUpdate:
        return AppEventThreadUpdateRef;
      default: {
        const unexpectedType = (value as { type?: string }).type ?? "unknown";
        throw new Error(`Unhandled AppEvent type received: ${unexpectedType}`);
      }
    }
  },
  types: [
    AppEventThreadCreateRef,
    AppEventThreadDeleteRef,
    AppEventMessageCreateRef,
    AppEventMessageUpdateRef,
    AppEventMessageDeleteRef,
    AppEventThreadUpdateRef
  ] as const
});
