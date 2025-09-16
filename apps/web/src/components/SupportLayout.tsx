import { useQuery } from "@apollo/client/react";
import { type FC, useEffect, useMemo, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { MessageForm } from "@/components/MessageForm";
import AISummarizer from "@/components/support/AISummarizer";
import MessagesPanel from "@/components/support/MessagesPanel";
import ThreadHeader from "@/components/support/ThreadHeader";
import TicketsSidebar from "@/components/support/TicketsSidebar";
import {
  ThreadsCountDocument,
  ThreadsDocument
} from "@/graphql/generated/graphql";
import { useAuth } from "@/hooks/useAuth";
import { useGlobalEvents } from "@/hooks/useGlobalEvents";
import { useThreadUIStore } from "@/store/thread";

const SupportLayout: FC = () => {
  const { user } = useAuth();
  const { activeThreadId, setDraft } = useThreadUIStore();
  const [loadingMore, setLoadingMore] = useState(false);
  const [summarizeRunId, setSummarizeRunId] = useState(0);
  const [search, setSearch] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  useEffect(() => {
    const id = setTimeout(() => setDebouncedQuery(search), 300);
    return () => clearTimeout(id);
  }, [search]);

  useEffect(() => {
    setLoadingMore(false);
  }, [debouncedQuery]);

  useGlobalEvents(Boolean(user));

  const {
    data: threadsData,
    loading: loadingThreads,
    error: threadsError,
    fetchMore
  } = useQuery(ThreadsDocument, {
    skip: !user,
    variables: { cursor: null, query: debouncedQuery || undefined }
  });

  const { data: threadsCountData } = useQuery(ThreadsCountDocument, {
    skip: !user
  });

  const hasMore = Boolean(threadsData?.threads?.cursor);

  const loadMore = async () => {
    const cursor = threadsData?.threads?.cursor;
    if (!cursor || loadingMore) {
      return;
    }
    setLoadingMore(true);

    try {
      await fetchMore({
        updateQuery: (prev, { fetchMoreResult }) => {
          const prevItems = prev.threads?.items ?? [];
          const nextItems = fetchMoreResult?.threads?.items ?? [];
          const nextCursor = fetchMoreResult?.threads?.cursor ?? null;
          return {
            ...prev,
            threads: {
              __typename: prev.threads?.__typename || "ThreadsPage",
              cursor: nextCursor,
              items: [...prevItems, ...nextItems]
            }
          };
        },
        variables: { cursor, query: debouncedQuery }
      });
    } catch (error) {
      console.error("Failed to load additional threads", error);
    } finally {
      setLoadingMore(false);
    }
  };

  const threads = useMemo(
    () => threadsData?.threads?.items ?? [],
    [threadsData]
  );

  const activeThread = useMemo(
    () => threads.find((t) => (t.id ?? "") === (activeThreadId ?? "")) ?? null,
    [threads, activeThreadId]
  );

  useEffect(() => {
    setSummarizeRunId(0);
    setDraft("");
  }, [activeThreadId]);

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <AppHeader />
      <div className="flex min-h-0 flex-1">
        <TicketsSidebar
          error={threadsError}
          hasMore={hasMore}
          loading={loadingThreads && threads.length === 0}
          loadingMore={loadingMore}
          onLoadMore={loadMore}
          onQueryChange={setSearch}
          query={search}
          threads={threads}
          totalCount={threadsCountData?.threadsCount}
        />
        <main className="flex min-h-0 min-w-0 flex-1 flex-col">
          <ThreadHeader
            messagesCount={activeThread?.messageCount ?? 0}
            onSummarize={
              activeThread ? () => setSummarizeRunId((n) => n + 1) : undefined
            }
            thread={activeThread}
          />
          {activeThreadId && summarizeRunId > 0 ? (
            <AISummarizer key={summarizeRunId} />
          ) : null}
          <section className="flex min-h-0 flex-1 flex-col">
            <MessagesPanel />
            {activeThreadId ? <MessageForm /> : null}
          </section>
        </main>
      </div>
    </div>
  );
};

export default SupportLayout;
