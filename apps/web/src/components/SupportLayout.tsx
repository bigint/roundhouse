import { useQuery } from "@apollo/client/react";
import {
  ChatBubbleLeftRightIcon,
  ClockIcon
} from "@heroicons/react/24/outline";
import { useEffect, useMemo, useRef, useState } from "react";
import type { VirtualizerHandle } from "virtua";
import { Virtualizer } from "virtua";
import { AppHeader } from "@/components/AppHeader";
import { LoginPrompt } from "@/components/LoginPrompt";
import { MessageForm } from "@/components/MessageForm";
import { MessageItem } from "@/components/MessageItem";
import { useThreadUIStore } from "@/components/stores/thread";
import {
  MessagesDocument,
  type MessagesQuery,
  type ThreadFieldsFragment,
  ThreadsDocument
} from "@/graphql/generated/graphql";
import { useAuth } from "@/hooks/useAuth";
import { useGlobalEvents } from "@/hooks/useGlobalEvents";
import { DATE_TIME_FORMAT, formatDate } from "@/utils/date";

type ThreadListItemProps = {
  thread: ThreadFieldsFragment;
  active?: boolean;
  onClick: () => void;
};

const ThreadListItem = ({
  thread,
  active = false,
  onClick
}: ThreadListItemProps) => {
  const updatedAt = thread.latestMessage?.createdAt ?? thread.createdAt ?? "";
  return (
    <button
      className={[
        "w-full rounded-lg border p-3 text-left transition",
        active
          ? "border-blue-300 bg-blue-50"
          : "border-gray-200 bg-white hover:border-gray-300"
      ].join(" ")}
      onClick={onClick}
      title={thread.title ?? "Ticket"}
      type="button"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate font-medium text-gray-900">
            {thread.title ?? "Untitled ticket"}
          </div>
          <div className="mt-0.5 flex items-center gap-3 text-gray-500 text-xs">
            <span className="inline-flex items-center gap-1">
              <ClockIcon aria-hidden className="size-3" />
              <time className="tabular-nums">
                {formatDate(updatedAt, DATE_TIME_FORMAT)}
              </time>
            </span>
            <span className="inline-flex items-center gap-1">
              <ChatBubbleLeftRightIcon aria-hidden className="size-3" />
              <span className="tabular-nums">{thread.messageCount ?? 0}</span>
              <span>msgs</span>
            </span>
          </div>
        </div>
      </div>
    </button>
  );
};

export const SupportLayout = () => {
  const { user } = useAuth();
  useGlobalEvents(Boolean(user));

  const [query, setQuery] = useState("");
  const activeThreadId = useThreadUIStore((s) => s.activeThreadId);
  const setActiveThreadId = useThreadUIStore((s) => s.setActiveThreadId);

  const {
    data: threadsData,
    loading: loadingThreads,
    error: threadsError
  } = useQuery(ThreadsDocument, {
    fetchPolicy: "cache-and-network",
    skip: !user,
    variables: { cursor: null }
  });

  const threads = useMemo(
    () => (threadsData?.threads?.items ?? []) as ThreadFieldsFragment[],
    [threadsData]
  );

  const filteredThreads = useMemo(
    () =>
      threads
        .filter((t) =>
          (t.title ?? "").toLowerCase().includes(query.trim().toLowerCase())
        )
        .slice(0, 200),
    [threads, query]
  );

  const { data: messagesData, loading: loadingMessages } = useQuery(
    MessagesDocument,
    {
      fetchPolicy: "cache-and-network",
      skip: !activeThreadId,
      variables: { threadId: activeThreadId as string }
    }
  );

  const messages = (messagesData?.messages ?? []) as NonNullable<
    MessagesQuery["messages"]
  >;

  const activeThread = useMemo(
    () => threads.find((t) => (t.id ?? "") === (activeThreadId ?? "")) ?? null,
    [threads, activeThreadId]
  );

  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const virtRef = useRef<VirtualizerHandle | null>(null);

  useEffect(() => {
    if (!activeThreadId) return;
    requestAnimationFrame(() => {
      const idx = messages.length > 0 ? messages.length - 1 : 0;
      virtRef.current?.scrollToIndex(idx, { align: "end" });
    });
  }, [activeThreadId, messages.length]);

  if (!user) {
    return <LoginPrompt />;
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <AppHeader />
      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-[320px] flex-col border-gray-200 border-r bg-gray-50/60 p-4 sm:flex">
          <div className="mb-3 font-semibold text-gray-900">Tickets</div>
          <div className="mb-3">
            <input
              aria-label="Search tickets"
              className="h-9 w-full rounded-md border border-gray-300 bg-white px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title"
              type="text"
              value={query}
            />
          </div>
          <div className="mb-2 text-gray-500 text-xs">Results</div>
          <nav className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain pr-1">
            {threadsError ? (
              <div className="rounded-md border border-red-200 bg-red-50 p-3 text-red-700 text-sm">
                Failed to load tickets
              </div>
            ) : loadingThreads ? (
              <div className="space-y-2 py-1">
                {Array.from({ length: 8 }).map((_, i) => (
                  <ThreadListItemSkeleton key={i} />
                ))}
              </div>
            ) : filteredThreads.length === 0 ? (
              <div className="rounded-md border border-gray-200 border-dashed p-6 text-center text-gray-500">
                No tickets yet
              </div>
            ) : (
              filteredThreads.map((t) => (
                <ThreadListItem
                  active={(t.id ?? "") === (activeThreadId ?? "")}
                  key={t.id}
                  onClick={() => setActiveThreadId((t.id as string) || "")}
                  thread={t}
                />
              ))
            )}
          </nav>
          <div className="mt-3 text-gray-500 text-xs">
            {threads.length} total
          </div>
        </aside>
        <main className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="flex items-center justify-between border-gray-200 border-b bg-white px-5 py-3">
            <div className="min-w-0">
              <div className="truncate font-semibold text-gray-900">
                {activeThread?.title ?? "Select a ticket"}
              </div>
              {activeThread ? (
                <div className="mt-0.5 flex flex-wrap items-center gap-3 text-gray-500 text-xs">
                  <span className="inline-flex items-center gap-1">
                    <ClockIcon aria-hidden className="size-3" />
                    <time className="tabular-nums">
                      {formatDate(
                        activeThread.createdAt ?? "",
                        DATE_TIME_FORMAT
                      )}
                    </time>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <ChatBubbleLeftRightIcon aria-hidden className="size-3" />
                    <span className="tabular-nums">
                      {activeThread.messageCount ?? messages.length}
                    </span>
                    <span>messages</span>
                  </span>
                </div>
              ) : (
                <div className="mt-0.5 text-gray-500 text-xs">
                  Choose a ticket from the list
                </div>
              )}
            </div>
          </div>
          <section className="flex min-h-0 flex-1 flex-col">
            <div
              className="min-h-0 flex-1 overflow-auto bg-white p-3"
              ref={scrollBodyRef}
            >
              {activeThreadId ? (
                <Virtualizer
                  overscan={6}
                  ref={virtRef}
                  scrollRef={scrollBodyRef}
                >
                  {messages.map((m) => (
                    <div className="rounded-lg p-2" key={m.id}>
                      <MessageItem message={m} timeVariant="datetime" />
                    </div>
                  ))}
                </Virtualizer>
              ) : (
                <div className="flex h-full items-center justify-center text-gray-500">
                  Select a ticket to view conversation
                </div>
              )}
              {loadingMessages && messages.length === 0 ? (
                <div className="space-y-2 py-1">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <MessageSkeleton key={i} />
                  ))}
                </div>
              ) : null}
              {activeThreadId && messages.length === 0 && !loadingMessages ? (
                <div className="flex items-center justify-center py-8 text-gray-500">
                  No messages yet
                </div>
              ) : null}
            </div>
            {activeThreadId ? <MessageForm /> : null}
          </section>
        </main>
      </div>
    </div>
  );
};

const ThreadListItemSkeleton = () => (
  <div className="w-full rounded-lg border border-gray-200 bg-white p-3">
    <div className="shimmer h-4 w-3/4 rounded bg-gray-200" />
    <div className="mt-2 flex items-center gap-3">
      <span className="inline-flex items-center gap-1">
        <span className="shimmer h-[14px] w-[14px] rounded bg-gray-200" />
        <span className="shimmer h-3 w-20 rounded bg-gray-200" />
      </span>
      <span className="inline-flex items-center gap-1">
        <span className="shimmer h-[14px] w-[14px] rounded bg-gray-200" />
        <span className="shimmer h-3 w-10 rounded bg-gray-200" />
      </span>
    </div>
  </div>
);

const MessageSkeleton = () => (
  <div className="rounded-lg p-2">
    <div className="flex items-start gap-3">
      <div className="shimmer h-7 w-7 rounded-full bg-gray-200" />
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <div className="shimmer h-4 w-32 rounded bg-gray-200" />
          <div className="shimmer h-3 w-24 rounded bg-gray-200" />
        </div>
        <div className="shimmer mt-1 h-3 w-64 rounded bg-gray-200" />
        <div className="shimmer mt-1 h-3 w-80 rounded bg-gray-200" />
      </div>
    </div>
  </div>
);

export default SupportLayout;
