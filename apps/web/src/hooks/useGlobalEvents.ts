import { useSubscription } from "@apollo/client/react";
import type {
  Message as AppMessage,
  Thread as AppThread
} from "@roundhouse/data/discord";
import { useEffect } from "react";
import { APP_EVENT, GET_MESSAGES, GET_THREADS } from "@/graphql/queries";
import { useEventsStore } from "@/store/eventsStore";

type GqlAppEvent =
  | { __typename: "ThreadCreateEvent"; type: string; thread: AppThread }
  | { __typename: "ThreadDeleteEvent"; type: string; threadId: string }
  | { __typename: "MessageEvent"; type: string; message: AppMessage }
  | {
      __typename: "MessageDeleteEvent";
      type: string;
      messageId: string;
      threadId: string;
    };

export const useGlobalEvents = (enabled: boolean) => {
  const sub = useSubscription<{ appEvent: GqlAppEvent }>(APP_EVENT, {
    onData: ({ data, client }) => {
      const evt = data.data?.appEvent;
      if (!evt) return;
      const eventType = String(evt.type || "");
      const typeLC = eventType.toLowerCase();
      if (evt.__typename === "MessageEvent") {
        const msg = evt.message;

        try {
          let existed = false;
          client.cache.updateQuery(
            { query: GET_MESSAGES, variables: { threadId: msg.threadId } },
            (prev: any) => {
              if (!prev?.messages) return prev;
              existed = prev.messages.some((m: any) => m.id === msg.id);
              if (existed) {
                return {
                  messages: prev.messages.map((m: any) =>
                    m.id === msg.id ? msg : m
                  )
                };
              }
              return { messages: [...prev.messages, msg] };
            }
          );
        } catch {}

        try {
          client.cache.updateQuery(
            { query: GET_THREADS, variables: { cursor: null } },
            (prev: any) => {
              if (!prev?.threads?.threads) return prev;
              const threads = prev.threads.threads.slice();
              const idx = threads.findIndex((t: any) => t.id === msg.threadId);
              if (idx >= 0) {
                const t = threads[idx];
                const isCreate = typeLC === "messagecreate";
                threads[idx] = {
                  ...t,
                  latestMessage: msg,
                  messageCount: isCreate
                    ? (t.messageCount ?? 0) + 1
                    : t.messageCount
                };
                return { threads: { ...prev.threads, threads } };
              }
              return prev;
            }
          );
        } catch {}
      } else if (evt.__typename === "MessageDeleteEvent") {
        const { messageId, threadId } = evt;
        try {
          client.cache.updateQuery(
            { query: GET_MESSAGES, variables: { threadId } },
            (prev: any) => {
              if (!prev?.messages) return prev;
              return {
                messages: prev.messages.filter((m: any) => m.id !== messageId)
              };
            }
          );
        } catch {}
        try {
          client.cache.updateQuery(
            { query: GET_THREADS, variables: { cursor: null } },
            (prev: any) => {
              if (!prev?.threads?.threads) return prev;
              const threads = prev.threads.threads.slice();
              const idx = threads.findIndex((t: any) => t.id === threadId);
              if (idx >= 0) {
                const t = threads[idx];
                threads[idx] = {
                  ...t,
                  messageCount: Math.max(0, (t.messageCount ?? 0) - 1)
                };
                return { threads: { ...prev.threads, threads } };
              }
              return prev;
            }
          );
        } catch {}
      } else if (evt.__typename === "ThreadCreateEvent") {
        const thread = evt.thread;
        try {
          client.cache.updateQuery(
            { query: GET_THREADS, variables: { cursor: null } },
            (prev: any) => {
              if (!prev?.threads?.threads) return prev;
              if (prev.threads.threads.find((t: any) => t.id === thread.id))
                return prev;
              return {
                threads: {
                  ...prev.threads,
                  threads: [thread, ...prev.threads.threads]
                }
              };
            }
          );
        } catch {}
      } else if (evt.__typename === "ThreadDeleteEvent") {
        const { threadId } = evt;
        try {
          client.cache.updateQuery(
            { query: GET_THREADS, variables: { cursor: null } },
            (prev: any) => {
              if (!prev?.threads?.threads) return prev;
              return {
                threads: {
                  ...prev.threads,
                  threads: prev.threads.threads.filter(
                    (t: any) => t.id !== threadId
                  )
                }
              };
            }
          );
        } catch {}
      }
    },
    skip: !enabled
  });
  const setGlobalConnected = useEventsStore((s) => s.setGlobalConnected);

  useEffect(() => {
    setGlobalConnected(Boolean(!sub.error));
  }, [sub.error, setGlobalConnected]);

  return Boolean(!sub.error);
};
