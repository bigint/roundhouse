import type { ApolloClient } from "@apollo/client";
import type { AppEventSubscription } from "@/graphql/generated/graphql";
import { patchThreads } from "../cacheUtils";

type ThreadCreate = Extract<
  NonNullable<AppEventSubscription["appEvent"]>,
  { __typename?: "ThreadCreateEvent" }
>;

export function handleThreadCreate(client: ApolloClient, event: ThreadCreate) {
  const thread = event.thread;
  if (!thread?.id) return;

  // Create the thread in the list
  patchThreads(client, (threads) => {
    if (threads.some((t) => t?.id === thread.id)) return;
    return [thread, ...threads];
  });
}
