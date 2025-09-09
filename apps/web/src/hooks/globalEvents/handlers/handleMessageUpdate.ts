import type { ApolloClient } from "@apollo/client";
import type { AppEventSubscription } from "@/graphql/generated/graphql";
import { patchMessages, patchThreads } from "../cacheUtils";

type MessageUpdate = Extract<
  NonNullable<AppEventSubscription["appEvent"]>,
  { __typename?: "MessageUpdateEvent" }
>;

export function handleMessageUpdate(
  client: ApolloClient,
  event: MessageUpdate
) {
  const msg = event.message;
  const threadId = msg?.threadId ?? "";
  if (!msg || !threadId) return;

  // Update the message in the list
  patchMessages(client, threadId, (list) =>
    list.map((m) => (m?.id === msg.id ? msg : m))
  );

  // Rename the latest message if it is the updated message
  patchThreads(client, (threads) =>
    threads.map((t) =>
      t?.id === threadId && t?.latestMessage?.id === msg.id
        ? { ...t, latestMessage: msg }
        : t
    )
  );
}
