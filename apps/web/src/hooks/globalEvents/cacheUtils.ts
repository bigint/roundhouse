import type { ApolloClient } from "@apollo/client";
import {
  MessagesDocument,
  type MessagesQuery,
  ThreadsDocument,
  type ThreadsQuery
} from "@/graphql/generated/graphql";

export type MessageList = NonNullable<MessagesQuery["messages"]>;
export type ThreadItems = NonNullable<
  NonNullable<ThreadsQuery["threads"]>["items"]
>;

export const patchQuery = <Q>(
  client: ApolloClient,
  opts: { query: any; variables?: any },
  updater: (prev: Q) => Q | null | undefined
) => {
  client.cache.updateQuery(opts, (prev: Q | null) =>
    prev ? (updater(prev) ?? prev) : prev
  );
};

export const patchMessages = (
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

export const patchThreads = (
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
