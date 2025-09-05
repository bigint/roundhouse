import { useApolloClient, useMutation, useQuery } from "@apollo/client/react";
import {
  ChatBubbleLeftRightIcon,
  ClockIcon,
  SparklesIcon,
  TrashIcon
} from "@heroicons/react/24/outline";
import * as Dialog from "@radix-ui/react-dialog";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { VirtualizerHandle } from "virtua";
import { Virtualizer } from "virtua";
import { Button } from "@/components/atoms/Button";
import { Spinner } from "@/components/atoms/Spinner";
import { MessageForm } from "@/components/molecules/MessageForm";
import { MessageItem } from "@/components/molecules/MessageItem";
import { useThreadUIStore } from "@/components/stores/thread";
import {
  DeleteMessageDocument,
  MessagesDocument,
  type MessagesQuery,
  ThreadSummaryDocument,
  ThreadsDocument
} from "@/graphql/generated/graphql";
import { DATE_TIME_FORMAT, formatDate } from "@/utils/date";

export const MessageModal = () => {
  const activeThreadId = useThreadUIStore((s) => s.activeThreadId);
  const onClose = useThreadUIStore((s) => s.closeModal);
  const open = Boolean(activeThreadId);
  const setDraft = useThreadUIStore((s) => s.setDraft);
  const client = useApolloClient();
  const [isSummarizing, setIsSummarizing] = useState(false);
  const summaryAccRef = useRef<string>("");
  const summarySubRef = useRef<{ unsubscribe: () => void } | null>(null);

  const startSummarize = () => {
    if (!activeThreadId || isSummarizing) return;
    summarySubRef.current?.unsubscribe();
    summaryAccRef.current = "";
    setDraft("");
    setIsSummarizing(true);

    const observable = client.subscribe({
      query: ThreadSummaryDocument,
      variables: { threadId: activeThreadId as string }
    });
    const sub = observable.subscribe({
      complete: () => {
        setIsSummarizing(false);
        toast.success("Summary complete");
      },
      error: () => setIsSummarizing(false),
      next: (result) => {
        const chunk = result.data?.summarizeThread ?? "";
        if (!chunk) return;
        summaryAccRef.current += chunk;
        setDraft(summaryAccRef.current);
      }
    });
    summarySubRef.current = sub;
  };

  const { loading: isLoading, data } = useQuery(MessagesDocument, {
    fetchPolicy: "cache-and-network",
    skip: !activeThreadId,
    variables: { threadId: activeThreadId as string }
  });

  const { data: threadsData } = useQuery(ThreadsDocument, {
    skip: false,
    variables: { cursor: null }
  });

  const threadList = threadsData?.threads?.items;
  const thread = activeThreadId
    ? (threadList?.find((t) => (t?.id ?? "") === activeThreadId) ?? null)
    : null;
  const messages = (data?.messages ?? []) as NonNullable<
    MessagesQuery["messages"]
  >;
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const virtRef = useRef<VirtualizerHandle | null>(null);
  const latestMessage =
    messages.length > 0 ? messages[messages.length - 1] : null;

  const [deleteMessageMutation, deleteMessageState] = useMutation(
    DeleteMessageDocument,
    {
      onCompleted: () => toast.success("Message deleted"),
      onError: () => toast.error("Failed to delete message")
    }
  );

  useEffect(() => {
    if (!open) return;
    if (messages.length === 0) return;
    requestAnimationFrame(() => {
      virtRef.current?.scrollToIndex(messages.length - 1, { align: "end" });
    });
  }, [open, messages.length]);

  return (
    <Dialog.Root
      onOpenChange={(o: boolean) => {
        if (!o) {
          summarySubRef.current?.unsubscribe();
          setIsSummarizing(false);
          onClose();
        }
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
                  disabled={isSummarizing}
                  onClick={startSummarize}
                  type="button"
                >
                  {isSummarizing ? (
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
                {messages.map((m) => (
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
                                messageId: m.id as string,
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
