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
    const index = threads.findIndex((t) => t?.id === thread.id);
    if (index < 0) return threads;
    const copy = threads.slice();
    copy[index] = { ...copy[index], ...thread };
    // move updated thread to top to reflect recent activity
    const rest = copy.filter((_, idx) => idx !== index);
    return [copy[index], ...rest];
  });
}
