import { useMutation, useQuery } from "@apollo/client/react";
import {
  ChatBubbleLeftRightIcon,
  ClockIcon,
  SparklesIcon,
  TrashIcon
} from "@heroicons/react/24/outline";
import * as Dialog from "@radix-ui/react-dialog";
import { useMutation as useRQMutation } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import type { VirtualizerHandle } from "virtua";
import { Virtualizer } from "virtua";
import { Button } from "@/components/atoms/Button";
import { Spinner } from "@/components/atoms/Spinner";
import { MessageForm } from "@/components/molecules/MessageForm";
import { MessageItem } from "@/components/molecules/MessageItem";
import { useThreadUIStore } from "@/components/stores/thread";
import { API_URL } from "@/config";
import {
  DeleteMessageDocument,
  MessagesDocument,
  type MessagesQuery,
  type MessagesQueryVariables,
  ThreadsDocument,
  type ThreadsQuery,
  type ThreadsQueryVariables
} from "@/graphql/generated/graphql";
import { DATE_TIME_FORMAT, formatDate } from "@/utils/date";

export const MessageModal = () => {
  const activeThreadId = useThreadUIStore((s) => s.activeThreadId);
  const onClose = useThreadUIStore((s) => s.closeModal);
  const open = Boolean(activeThreadId);
  const setDraft = useThreadUIStore((s) => s.setDraft);
  const summarizeAbort = useRef<AbortController | null>(null);

  const summarizeMutation = useRQMutation({
    mutationFn: async () => {
      if (!activeThreadId) throw new Error("No active thread");
      summarizeAbort.current?.abort();
      const controller = new AbortController();
      summarizeAbort.current = controller;

      const res = await fetch(
        `${API_URL}/threads/${activeThreadId}/summarize`,
        { credentials: "include", method: "POST", signal: controller.signal }
      );
      if (!res.ok || !res.body) {
        throw new Error("Failed to start summary stream");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      setDraft("");
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        if (value) {
          acc += decoder.decode(value, { stream: true });
          setDraft(acc);
        }
      }
      acc += decoder.decode();
      setDraft(acc);
      return { success: true } as const;
    }
  });

  const { loading: isLoading, data } = useQuery<
    MessagesQuery,
    MessagesQueryVariables
  >(MessagesDocument, {
    fetchPolicy: "cache-and-network",
    skip: !activeThreadId,
    variables: { threadId: activeThreadId as string }
  });

  const { data: threadsData } = useQuery<ThreadsQuery, ThreadsQueryVariables>(
    ThreadsDocument,
    {
      skip: false,
      variables: { cursor: null }
    }
  );

  const threads = threadsData?.threads?.threads;
  const thread = activeThreadId
    ? threads?.find((t: any) => t.id === activeThreadId) || null
    : null;
  const messages = data?.messages || [];
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const virtRef = useRef<VirtualizerHandle | null>(null);
  const latestMessage =
    messages.length > 0 ? messages[messages.length - 1] : null;

  const [deleteMessageMutation, deleteMessageState] = useMutation(
    DeleteMessageDocument
  );

  useEffect(() => {
    if (!open) return;
    if (messages.length === 0) return;
    requestAnimationFrame(() => {
      virtRef.current?.scrollToIndex(messages.length - 1, { align: "end" });
    });
  }, [open, messages.length]);

  useEffect(() => {
    if (!open) {
      summarizeAbort.current?.abort();
    }
  }, [open]);

  return (
    <Dialog.Root
      onOpenChange={(o: boolean) => {
        if (!o) onClose();
      }}
      open={open}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/40" />
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <Dialog.Content className="relative flex max-h-[80vh] min-h-0 w-full max-w-3xl flex-col rounded-xl border border-gray-200 bg-white shadow-xl focus:outline-none">
            <div className="flex items-center justify-between gap-3 border-gray-200 border-b p-4">
              <div className="min-w-0">
                <Dialog.Title className="truncate font-semibold">
                  {thread?.title || "Thread"}
                </Dialog.Title>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-gray-500 text-xs">
                  <span
                    className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white/70 px-2 py-1"
                    title={
                      latestMessage
                        ? `Updated ${formatDate(latestMessage.createdAt ?? "", DATE_TIME_FORMAT)}`
                        : thread
                          ? `Created ${formatDate(thread.createdAt ?? "", DATE_TIME_FORMAT)}`
                          : undefined
                    }
                  >
                    <ClockIcon aria-hidden className="size-3.5" />
                    <time className="tabular-nums">
                      {latestMessage
                        ? formatDate(
                            latestMessage.createdAt ?? "",
                            DATE_TIME_FORMAT
                          )
                        : thread
                          ? formatDate(thread.createdAt ?? "", DATE_TIME_FORMAT)
                          : ""}
                    </time>
                  </span>
                  <span
                    className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-gray-50 px-2 py-1 text-gray-700"
                    title={`${thread?.messageCount ?? messages.length} ${(thread?.messageCount ?? messages.length) === 1 ? "message" : "messages"}`}
                  >
                    <ChatBubbleLeftRightIcon aria-hidden className="size-3.5" />
                    <span className="tabular-nums">
                      {thread?.messageCount ?? messages.length}
                    </span>
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-5">
                <button
                  aria-label="Summarize thread"
                  disabled={summarizeMutation.isPending}
                  onClick={() => summarizeMutation.mutate()}
                  type="button"
                >
                  {summarizeMutation.isPending ? (
                    "Summarizing..."
                  ) : (
                    <SparklesIcon aria-hidden className="size-4" />
                  )}
                </button>
                <Dialog.Close asChild>
                  <Button aria-label="Close" size="sm">
                    Close
                  </Button>
                </Dialog.Close>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-auto p-2" ref={bodyRef}>
              <Virtualizer overscan={6} ref={virtRef} scrollRef={bodyRef}>
                {messages.map((m: any) => (
                  <div key={m.id}>
                    <div className="group relative rounded-lg border border-transparent p-2 hover:border-gray-200">
                      <MessageItem message={m} timeVariant="datetime" />
                      <div className="absolute top-2 right-2 opacity-100 transition md:opacity-0 md:group-hover:opacity-100">
                        <button
                          aria-label="Delete message"
                          disabled={deleteMessageState.loading}
                          onClick={() =>
                            deleteMessageMutation({
                              variables: {
                                messageId: m.id,
                                threadId: activeThreadId as string
                              }
                            })
                          }
                          type="button"
                        >
                          <TrashIcon aria-hidden className="size-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </Virtualizer>
              {}
              {isLoading ? (
                <div className="flex items-center justify-center py-8 text-gray-600">
                  <Spinner className="mr-2" /> Loading messages...
                </div>
              ) : null}
              {messages.length === 0 && !isLoading ? (
                <div className="flex items-center justify-center py-8 text-gray-600">
                  No messages yet.
                </div>
              ) : null}
            </div>
            <MessageForm />
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
