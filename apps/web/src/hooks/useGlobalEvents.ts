import { useSubscription } from "@apollo/client/react";
import { useEffect, useRef } from "react";
import {
  AppEventDocument,
  MessagesDocument,
  type MessagesQuery,
  ThreadsDocument,
  type ThreadsQuery
} from "@/graphql/generated/graphql";
import { useEventsStore } from "@/store/eventsStore";

export const useGlobalEvents = (enabled: boolean) => {
  const sub = useSubscription(AppEventDocument, {
    onData: ({ data, client }) => {
      const evt = data.data?.appEvent;
      if (!evt) {
        return;
      }

      const updateMessages = (
        threadId: string,
        updater: (
          messages: NonNullable<MessagesQuery["messages"]>
        ) => NonNullable<MessagesQuery["messages"]> | undefined
      ) => {
        client.cache.updateQuery(
          { query: MessagesDocument, variables: { threadId } },
          (prev: MessagesQuery | null) => {
            if (!prev?.messages) {
              return prev;
            }
            const next = updater(prev.messages);
            if (!next) {
              return prev;
            }
            return { ...prev, messages: next };
          }
        );
      };

      const updateThreads = (
        updater: (
          threads: NonNullable<NonNullable<ThreadsQuery["threads"]>["items"]>
        ) =>
          | NonNullable<NonNullable<ThreadsQuery["threads"]>["items"]>
          | undefined
      ) => {
        client.cache.updateQuery(
          { query: ThreadsDocument, variables: { cursor: null } },
          (prev: ThreadsQuery | null) => {
            if (!prev?.threads?.items) {
              return prev;
            }
            const nextThreads = updater(prev.threads.items);
            if (!nextThreads) {
              return prev;
            }
            return {
              ...prev,
              threads: { ...prev.threads, items: nextThreads }
            };
          }
        );
      };

      switch (evt.__typename) {
        case "MessageCreateEvent": {
          const msg = evt.message;
          const threadId = msg?.threadId ?? "";
          if (!msg || !threadId) {
            break;
          }

          updateMessages(threadId, (messages) => {
            const exists = messages.some((m) => m?.id === msg.id);
            if (exists) {
              return messages.map((m) => (m?.id === msg.id ? msg : m));
            }
            return [...messages, msg];
          });

          updateThreads((threads) => {
            const idx = threads.findIndex((t) => t?.id === threadId);
            if (idx < 0) {
              return;
            }
            const t = threads[idx];
            const next = threads.slice();
            next[idx] = {
              ...t,
              latestMessage: msg,
              messageCount: (t?.messageCount ?? 0) + 1
            };
            return next;
          });
          break;
        }

        case "MessageDeleteEvent": {
          const { messageId, threadId } = evt;
          if (!threadId) {
            break;
          }

          updateMessages(threadId, (messages) =>
            messages.filter((m) => m?.id !== messageId)
          );

          updateThreads((threads) => {
            const idx = threads.findIndex((t) => t?.id === threadId);
            if (idx < 0) {
              return;
            }
            const t = threads[idx];
            const next = threads.slice();
            next[idx] = {
              ...t,
              messageCount: Math.max(0, (t?.messageCount ?? 0) - 1)
            };
            return next;
          });
          break;
        }

        case "ThreadCreateEvent": {
          const thread = evt.thread;
          if (!thread?.id) {
            break;
          }
          updateThreads((threads) => {
            if (threads.find((t) => t?.id === thread.id)) {
              return;
            }
            return [thread, ...threads];
          });
          break;
        }

        case "ThreadDeleteEvent": {
          const { threadId } = evt;
          if (!threadId) {
            break;
          }
          updateThreads((threads) => threads.filter((t) => t?.id !== threadId));
          break;
        }

        default:
          break;
      }
    },
    skip: !enabled
  });

  const setGlobalConnected = useEventsStore((s) => s.setGlobalConnected);
  const lastConnectedRef = useRef<boolean | null>(null);

  useEffect(() => {
    const connected = Boolean(!sub.error);
    setGlobalConnected(connected);
    if (lastConnectedRef.current === connected) {
      return;
    }
    lastConnectedRef.current = connected;
  }, [sub.error, setGlobalConnected]);

  return Boolean(!sub.error);
};
