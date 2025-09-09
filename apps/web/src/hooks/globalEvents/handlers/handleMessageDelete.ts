import type { ApolloClient } from "@apollo/client";
import type { AppEventSubscription } from "@/graphql/generated/graphql";
import { patchMessages, patchThreads } from "../cacheUtils";

type MessageDelete = Extract<
  NonNullable<AppEventSubscription["appEvent"]>,
  { __typename?: "MessageDeleteEvent" }
>;

export function handleMessageDelete(
  client: ApolloClient,
  event: MessageDelete
) {
  const { messageId, threadId } = event;
  if (!threadId) return;

  // Remove the message from the list
  patchMessages(client, threadId, (list) =>
    list.filter((m) => m?.id !== messageId)
  );

  // Update the thread with the new message and count after removing
  patchThreads(client, (threads) =>
    threads.map((t) =>
      t?.id === threadId
        ? { ...t, messageCount: (t?.messageCount ?? 0) - 1 }
        : t
    )
  );
}
