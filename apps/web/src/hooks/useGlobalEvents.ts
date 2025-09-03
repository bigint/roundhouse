import { DiscordEvent } from "@roundhouse/data/constants";
import type {
  MessageResponse,
  Thread,
  ThreadsResponse
} from "@roundhouse/data/discord";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { API_URL } from "@/config";
import { useEventSource } from "@/hooks/useEventSource";
import { useEventsStore } from "@/store/eventsStore";
import { useTypingStore } from "@/store/typingStore";
import {
  adjustThreadMessageCount,
  appendMessageToThreadCache,
  maybeUpdateThreadPreviewFromMessage,
  removeMessageFromThreadCache,
  removeThreadFromCache,
  updateMessageInThreadCache,
  upsertThreadLatestMessage
} from "@/utils/cache";

export const useGlobalEvents = (enabled: boolean) => {
  const queryClient = useQueryClient();
  const endpoint = enabled ? `${API_URL}/sse` : null;
  const connected = useEventSource(endpoint, {
    [DiscordEvent.MessageCreate]: (data: MessageResponse) => {
      const msg = data.message;
      appendMessageToThreadCache(queryClient, msg.threadId, msg);
      upsertThreadLatestMessage(queryClient, msg);
      adjustThreadMessageCount(queryClient, msg.threadId, 1);
      // Stop typing indicator once message is created
      try {
        useTypingStore.getState().stopTyping(msg.threadId, msg.author.id);
      } catch {}
    },
    [DiscordEvent.MessageDelete]: (data: {
      threadId: string;
      messageId: string;
    }) => {
      removeMessageFromThreadCache(queryClient, data.threadId, data.messageId);
      adjustThreadMessageCount(queryClient, data.threadId, -1);
    },
    [DiscordEvent.MessageUpdate]: (data: MessageResponse) => {
      const msg = data.message;
      updateMessageInThreadCache(queryClient, msg.threadId, msg);
      maybeUpdateThreadPreviewFromMessage(queryClient, msg);
    },
    [DiscordEvent.ThreadCreate]: (data: { thread: Thread }) => {
      queryClient.setQueryData<ThreadsResponse>(["threads"], (prev) => {
        const threads = prev?.threads ?? [];
        if (threads.find((t) => t.id === data.thread.id)) return prev;
        if (!prev) return prev;
        return { ...prev, threads: [data.thread, ...threads] };
      });
    },
    [DiscordEvent.ThreadDelete]: (data: { threadId: string }) => {
      removeThreadFromCache(queryClient, data.threadId);
    },
    [DiscordEvent.TypingStart]: (data: {
      typing: {
        threadId: string;
        user: { id: string; username: string };
        expiresInMs?: number;
      };
    }) => {
      const { threadId, user, expiresInMs } = data.typing;
      useTypingStore.getState().startTyping(threadId, user, expiresInMs);
    }
  });
  const setGlobalConnected = useEventsStore((s) => s.setGlobalConnected);

  useEffect(() => {
    setGlobalConnected(connected);
  }, [connected, setGlobalConnected]);

  return connected;
};
