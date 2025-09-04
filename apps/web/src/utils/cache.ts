import type { QueryClient } from "@tanstack/react-query";
import type {
  MessageFieldsFragment,
  ThreadFieldsFragment
} from "@/graphql/generated/graphql";

type MessagesCache = { messages: MessageFieldsFragment[] };
type ThreadsCache = {
  nextCursor: string | null;
  threads: ThreadFieldsFragment[];
};

export const appendMessageToThreadCache = (
  queryClient: QueryClient,
  threadId: string,
  msg: MessageFieldsFragment
) => {
  queryClient.setQueryData<MessagesCache>(
    ["threadMessages", threadId],
    (prev) => {
      const list = prev?.messages ? [...prev.messages] : [];
      if (!list.find((m) => m.id === msg.id)) list.push(msg);
      return { messages: list };
    }
  );
};

export const removeMessageFromThreadCache = (
  queryClient: QueryClient,
  threadId: string,
  messageId: string
) => {
  queryClient.setQueryData<MessagesCache>(
    ["threadMessages", threadId],
    (prev) => {
      if (!prev) return prev;
      const messages = (prev.messages || []).filter((m) => m.id !== messageId);
      return { messages };
    }
  );
};

export const removeThreadFromCache = (
  queryClient: QueryClient,
  threadId: string
) => {
  queryClient.setQueryData<ThreadsCache>(["threads"], (prev) => {
    if (!prev) return prev;
    const threads = (prev.threads || []).filter((t) => t.id !== threadId);
    return { ...prev, threads };
  });

  try {
    queryClient.removeQueries({
      exact: true,
      queryKey: ["threadMessages", threadId]
    });
  } catch {}
};

export const updateMessageInThreadCache = (
  queryClient: QueryClient,
  threadId: string,
  msg: MessageFieldsFragment
) => {
  queryClient.setQueryData<MessagesCache>(
    ["threadMessages", threadId],
    (prev) => {
      if (!prev) return prev;
      const messages = (prev.messages || []).map((m) =>
        m.id === msg.id ? msg : m
      );
      return { messages };
    }
  );
};

export const maybeUpdateThreadPreviewFromMessage = (
  queryClient: QueryClient,
  msg: MessageFieldsFragment
) => {
  queryClient.setQueryData<ThreadsCache>(
    ["threads"],
    (prev: ThreadsCache | undefined) => {
      if (!prev?.threads) return prev;
      const threads = prev.threads.map((t) => ({
        ...t,
        latestMessage:
          t.latestMessage && t.latestMessage.id === msg.id
            ? { ...t.latestMessage, content: msg.content }
            : t.latestMessage
      }));

      return { ...prev, threads };
    }
  );
};

export const upsertThreadLatestMessage = (
  queryClient: QueryClient,
  msg: MessageFieldsFragment
) => {
  queryClient.setQueryData<ThreadsCache>(
    ["threads"],
    (prev: ThreadsCache | undefined) => {
      if (!prev?.threads) return prev;
      const threads = prev.threads.map((t) =>
        t.id === msg.threadId ? { ...t, latestMessage: msg } : t
      );
      return { ...prev, threads };
    }
  );
};

export const adjustThreadMessageCount = (
  queryClient: QueryClient,
  threadId: string,
  delta: number
) => {
  queryClient.setQueryData<ThreadsCache>(
    ["threads"],
    (prev: ThreadsCache | undefined) => {
      if (!prev?.threads) return prev;
      const threads = prev.threads.map((t) =>
        t.id === threadId
          ? {
              ...t,
              messageCount: Math.max(0, (t.messageCount ?? 0) + delta)
            }
          : t
      );
      return { ...prev, threads };
    }
  );
};
