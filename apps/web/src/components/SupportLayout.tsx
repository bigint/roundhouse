import { gql } from "@apollo/client/core";
import { useQuery } from "@apollo/client/react";
import { useMemo, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { LoginPrompt } from "@/components/LoginPrompt";
import { MessageForm } from "@/components/MessageForm";
import { useThreadUIStore } from "@/components/stores/thread";
import MessagesPanel from "@/components/support/MessagesPanel";
import ThreadHeader from "@/components/support/ThreadHeader";
import TicketsSidebar from "@/components/support/TicketsSidebar";
import {
  MessagesDocument,
  type MessagesQuery,
  type ThreadFieldsFragment,
  ThreadsDocument
} from "@/graphql/generated/graphql";
import { useAuth } from "@/hooks/useAuth";
import { useGlobalEvents } from "@/hooks/useGlobalEvents";

export const SupportLayout = () => {
  const { user } = useAuth();
  useGlobalEvents(Boolean(user));

  const [query, setQuery] = useState("");
  const activeThreadId = useThreadUIStore((s) => s.activeThreadId);
  const setActiveThreadId = useThreadUIStore((s) => s.setActiveThreadId);

  const {
    data: threadsData,
    loading: loadingThreads,
    error: threadsError,
    fetchMore
  } = useQuery(ThreadsDocument, {
    fetchPolicy: "cache-and-network",
    notifyOnNetworkStatusChange: true,
    skip: !user,
    variables: { cursor: null }
  });

  const THREADS_COUNT = gql`
    query ThreadsCount {
      threadsCount
    }
  `;
  const { data: threadsCountData } = useQuery<{ threadsCount: number }>(
    THREADS_COUNT,
    { skip: !user }
  );

  const [loadingMore, setLoadingMore] = useState(false);
  const hasMore = Boolean(threadsData?.threads?.cursor);

  const loadMore = async () => {
    const cursor = threadsData?.threads?.cursor;
    if (!cursor || loadingMore) return;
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
        variables: { cursor }
      });
    } finally {
      setLoadingMore(false);
    }
  };

  const threads = useMemo(
    () => (threadsData?.threads?.items ?? []) as ThreadFieldsFragment[],
    [threadsData]
  );

  const filteredThreads = useMemo(
    () =>
      threads.filter((t) =>
        (t.title ?? "").toLowerCase().includes(query.trim().toLowerCase())
      ),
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

  // scroller handled inside MessagesPanel

  if (!user) {
    return <LoginPrompt />;
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <AppHeader />
      <div className="flex min-h-0 flex-1">
        <TicketsSidebar
          activeThreadId={activeThreadId}
          error={threadsError}
          hasMore={hasMore}
          loading={loadingThreads && threads.length === 0}
          loadingMore={loadingMore}
          onLoadMore={loadMore}
          onQueryChange={setQuery}
          onSelect={(id) => setActiveThreadId(id)}
          query={query}
          threads={filteredThreads}
          totalCount={threadsCountData?.threadsCount ?? null}
        />
        <main className="flex min-h-0 min-w-0 flex-1 flex-col">
          <ThreadHeader messagesCount={messages.length} thread={activeThread} />
          <section className="flex min-h-0 flex-1 flex-col">
            <MessagesPanel
              activeThreadId={activeThreadId}
              loading={loadingMessages}
              messages={messages}
            />
            {activeThreadId ? <MessageForm /> : null}
          </section>
        </main>
      </div>
    </div>
  );
};

export default SupportLayout;
