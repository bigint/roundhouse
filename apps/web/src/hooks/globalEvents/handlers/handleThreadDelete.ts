import type { ApolloClient } from "@apollo/client";
import type { AppEventSubscription } from "@/graphql/generated/graphql";
import { patchThreads } from "../cacheUtils";

type ThreadDelete = Extract<
  NonNullable<AppEventSubscription["appEvent"]>,
  { __typename?: "ThreadDeleteEvent" }
>;

export function handleThreadDelete(client: ApolloClient, event: ThreadDelete) {
  const { threadId } = event;
  if (!threadId) return;

  // Delete the thread from the list
  patchThreads(client, (threads) =>
    threads.filter((thread) => thread?.id !== threadId)
  );
}
