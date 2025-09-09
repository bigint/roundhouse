import type { ApolloClient } from "@apollo/client";
import type { AppEventSubscription } from "@/graphql/generated/graphql";
import { patchMessages, patchThreads } from "../cacheUtils";

type MessageCreate = Extract<
  NonNullable<AppEventSubscription["appEvent"]>,
  { __typename?: "MessageCreateEvent" }
>;

export function handleMessageCreate(
  client: ApolloClient,
  event: MessageCreate
) {
  const msg = event.message;
  const threadId = msg?.threadId ?? "";
  if (!msg || !threadId) return;

  // Add the message to the list
  patchMessages(client, threadId, (list) => {
    return [...list, msg];
  });

  // Update the thread with the new message and count
  patchThreads(client, (threads) => {
    const found = threads.find((t) => t?.id === threadId);
    if (!found) return threads;

    const updated = {
      ...found,
      latestMessage: msg,
      messageCount: (found.messageCount ?? 0) + 1
    };

    return [updated, ...threads.filter((t) => t?.id !== threadId)];
  });
}
