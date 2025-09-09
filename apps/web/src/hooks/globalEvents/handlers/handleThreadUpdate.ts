import type { ApolloClient } from "@apollo/client";
import type { AppEventSubscription } from "@/graphql/generated/graphql";
import { patchThreads } from "../cacheUtils";

type ThreadUpdate = Extract<
  NonNullable<AppEventSubscription["appEvent"]>,
  { __typename?: "ThreadUpdateEvent" }
>;

export function handleThreadUpdate(client: ApolloClient, event: ThreadUpdate) {
  const thread = (event as any).thread;
  if (!thread?.id) return;

  // Update the thread's metadata in the list
  patchThreads(client, (threads) => {
    const found = threads.find((t) => t?.id === thread.id);
    if (!found) return threads;

    const updated = { ...found, ...thread };
    return [updated, ...threads.filter((t) => t?.id !== thread.id)];
  });
}
