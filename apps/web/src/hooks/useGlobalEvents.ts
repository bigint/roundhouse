import { useSubscription } from "@apollo/client/react";
import { useEffect } from "react";
import { APP_EVENT, GET_MESSAGES, GET_THREADS } from "@/graphql/queries";
import { useEventsStore } from "@/store/eventsStore";
import { useTypingStore } from "@/store/typingStore";

export const useGlobalEvents = (enabled: boolean) => {
  const sub = useSubscription<{ appEvent: any }>(APP_EVENT, {
    onData: ({ data, client }) => {
      const evt = data.data?.appEvent;
      if (!evt) return;
      if (
        evt.__typename === "MessageEvent" &&
        (evt as any).type === "MESSAGE_CREATE"
      ) {
        const msg = evt.message;
        // Update messages list
        try {
          client.cache.updateQuery(
            { query: GET_MESSAGES, variables: { threadId: msg.threadId } },
            (prev: any) => {
              if (!prev?.messages) return prev;
              if (prev.messages.find((m: any) => m.id === msg.id)) return prev;
              return { messages: [...prev.messages, msg] };
            }
          );
        } catch {}
        // Update threads latestPreview and count
        try {
          client.cache.updateQuery(
            { query: GET_THREADS, variables: { cursor: null } },
            (prev: any) => {
              if (!prev?.threads?.threads) return prev;
              const threads = prev.threads.threads.slice();
              const idx = threads.findIndex((t: any) => t.id === msg.threadId);
              if (idx >= 0) {
                const t = threads[idx];
                threads[idx] = {
                  ...t,
                  latestMessage: msg,
                  messageCount: (t.messageCount ?? 0) + 1
                };
                return { threads: { ...prev.threads, threads } };
              }
              return prev;
            }
          );
        } catch {}
        // typing indicator stop
        try {
          useTypingStore.getState().stopTyping(msg.threadId, msg.author.id);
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
      } else if (
        evt.__typename === "MessageEvent" &&
        (evt as any).type === "MESSAGE_UPDATE"
      ) {
        const msg = (evt as any).message;
        try {
          client.cache.updateQuery(
            { query: GET_MESSAGES, variables: { threadId: msg.threadId } },
            (prev: any) => {
              if (!prev?.messages) return prev;
              return {
                messages: prev.messages.map((m: any) =>
                  m.id === msg.id ? msg : m
                )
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
              const idx = threads.findIndex(
                (t: any) => t.latestMessage?.id === msg.id
              );
              if (idx >= 0) {
                const t = threads[idx];
                threads[idx] = { ...t, latestMessage: msg };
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
      } else if (evt.__typename === "TypingEvent") {
        const { threadId, user, expiresInMs } = evt.typing;
        useTypingStore.getState().startTyping(threadId, user, expiresInMs);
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
