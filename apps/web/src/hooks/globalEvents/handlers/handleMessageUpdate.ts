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
}
