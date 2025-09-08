import type { ApolloClient } from "@apollo/client";
import { useSubscription } from "@apollo/client/react";
import { useEffect, useRef } from "react";
import {
  AppEventDocument,
  MessagesDocument,
  type MessagesQuery,
  ThreadsDocument,
  type ThreadsQuery
} from "@/graphql/generated/graphql";
import { useEventsStore } from "@/store/events";

type MessageList = NonNullable<MessagesQuery["messages"]>;
type ThreadItems = NonNullable<NonNullable<ThreadsQuery["threads"]>["items"]>;

const patchQuery = <Q>(
  client: ApolloClient,
  opts: { query: any; variables?: any },
  updater: (prev: Q) => Q | null | undefined
) => {
  client.cache.updateQuery(opts, (prev: Q | null) =>
    prev ? (updater(prev) ?? prev) : prev
  );
};

const patchMessages = (
  client: ApolloClient,
  threadId: string,
  apply: (list: MessageList) => MessageList | undefined
) => {
  patchQuery<MessagesQuery>(
    client,
    { query: MessagesDocument, variables: { threadId } },
    (prev) => {
      if (!prev.messages) return prev;
      const next = apply(prev.messages);
      if (!next) return prev;
      return { ...prev, messages: next };
    }
  );
};

const patchThreads = (
  client: ApolloClient,
  apply: (items: ThreadItems) => ThreadItems | undefined
) => {
  patchQuery<ThreadsQuery>(
    client,
    { query: ThreadsDocument, variables: { cursor: null } },
    (prev) => {
      const items = prev.threads?.items;
      if (!items) return prev;
      const next = apply(items);
      if (!next) return prev;
      return { ...prev, threads: { ...prev.threads, items: next } };
    }
  );
};

export const useGlobalEvents = (enabled: boolean) => {
  const { setGlobalConnected } = useEventsStore();
  const lastConnectedRef = useRef<boolean | null>(null);

  const { error } = useSubscription(AppEventDocument, {
    onData: ({ data, client }) => {
      const event = data.data?.appEvent;
      if (!event) return;

      switch (event.__typename) {
        case "MessageCreateEvent": {
          const msg = event.message;
          const threadId = msg?.threadId ?? "";
          if (!msg || !threadId) return;

          // Add the message to the list
          patchMessages(client, threadId, (list) => {
            return [...list, msg];
          });

          // Update the thread with the new message and count
          patchThreads(client, (threads) => {
            const index = threads.findIndex((t) => t?.id === threadId);
            if (index < 0) return;
            const thread = threads[index];
            const updated = {
              ...thread,
              latestMessage: msg,
              messageCount: (thread?.messageCount ?? 0) + 1
            };
            const rest = threads.filter((_, idx) => idx !== index);
            return [updated, ...rest];
          });
          return;
        }

        case "ThreadUpdateEvent": {
          const thread = (event as any).thread;
          if (!thread?.id) return;

          // Update the thread's metadata in the list
          patchThreads(client, (threads) => {
            const index = threads.findIndex((t) => t?.id === thread.id);
            if (index < 0) return threads;
            const copy = threads.slice();
            copy[index] = { ...copy[index], ...thread };
            // move updated thread to top to reflect recent activity
            const rest = copy.filter((_, idx) => idx !== index);
            return [copy[index], ...rest];
          });
          return;
        }

        case "MessageUpdateEvent": {
          const msg = event.message;
          const threadId = msg?.threadId ?? "";
          if (!msg || !threadId) return;

          // Update the message in the list
          patchMessages(client, threadId, (list) => {
            const index = list.findIndex((m) => m?.id === msg.id);
            if (index < 0) return list;
            const copy = list.slice();
            copy[index] = msg;
            return copy;
          });

          // Rename the latest message if it is the updated message
          patchThreads(client, (threads) => {
            const index = threads.findIndex((t) => t?.id === threadId);
            if (index < 0) return;
            const copy = threads.slice();
            const thread = copy[index];
            const isLatest = thread?.latestMessage?.id === msg.id;
            if (!isLatest) return copy;
            copy[index] = { ...thread, latestMessage: msg };
            return copy;
          });
          return;
        }

        case "MessageDeleteEvent": {
          const { messageId, threadId } = event;
          if (!threadId) return;

          // Remove the message from the list
          patchMessages(client, threadId, (list) =>
            list.filter((m) => m?.id !== messageId)
          );

          // Update the thread with the new message and count after removing
          patchThreads(client, (threads) => {
            const index = threads.findIndex((t) => t?.id === threadId);
            if (index < 0) return;
            const copy = threads.slice();
            const thread = copy[index];
            copy[index] = {
              ...thread,
              messageCount: Math.max(0, (thread?.messageCount ?? 0) - 1)
            };
            return copy;
          });
          return;
        }

        case "ThreadCreateEvent": {
          const thread = event.thread;
          if (!thread?.id) return;

          // Create the thread in the list
          patchThreads(client, (threads) => {
            if (threads.some((t) => t?.id === thread.id)) return;
            return [thread, ...threads];
          });
          return;
        }

        case "ThreadDeleteEvent": {
          const { threadId } = event;
          if (!threadId) return;

          // Delete the thread from the list
          patchThreads(client, (threads) =>
            threads.filter((thread) => thread?.id !== threadId)
          );
          return;
        }

        default:
          return;
      }
    },
    skip: !enabled
  });

  useEffect(() => {
    const connected = !error;
    if (lastConnectedRef.current !== connected) {
      lastConnectedRef.current = connected;
      setGlobalConnected(connected);
    }
  }, [error, setGlobalConnected]);

  return !error;
};
