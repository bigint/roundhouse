import { useQuery } from "@apollo/client/react";
import type { ThreadsResponse } from "@roundhouse/data/discord";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/atoms/Button";
import { LoginPrompt } from "@/components/molecules/LoginPrompt";
import { AppHeader } from "@/components/organisms/AppHeader";
import { MessageModal } from "@/components/organisms/MessageModal";
import { ThreadGrid } from "@/components/organisms/ThreadGrid";
import { ThreadsSummary } from "@/components/organisms/ThreadsSummary";
import { GET_THREADS } from "@/graphql/queries";
import { useAuth } from "@/hooks/useAuth";
import { useGlobalEvents } from "@/hooks/useGlobalEvents";

const Home = () => {
  const { user } = useAuth();
  useGlobalEvents(Boolean(user));
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);
  const paginationRef = useRef<HTMLDivElement | null>(null);

  const threadsQuery = useQuery<{ threads: ThreadsResponse }>(GET_THREADS, {
    fetchPolicy: "cache-and-network",
    skip: !user,
    variables: { cursor: null as string | null }
  });

  const loadMore = async () => {
    const nextCursor = threadsQuery.data?.threads.nextCursor ?? null;
    if (!nextCursor) return;

    setLoadingMore(true);
    setLoadMoreError(null);

    try {
      await threadsQuery.fetchMore({
        updateQuery: (prev: any, { fetchMoreResult }: any) => {
          if (!fetchMoreResult) return prev;
          const prevThreads = prev.threads.threads ?? [];
          const newThreads = fetchMoreResult.threads.threads.filter(
            (t: any) => !prevThreads.find((pt: any) => pt.id === t.id)
          );
          return {
            threads: {
              __typename: fetchMoreResult.threads.__typename,
              nextCursor: fetchMoreResult.threads.nextCursor,
              threads: [...prevThreads, ...newThreads]
            }
          } as { threads: ThreadsResponse & { __typename?: string } };
        },
        variables: { cursor: nextCursor }
      });
    } catch (e) {
      setLoadMoreError(e instanceof Error ? e.message : "Failed to load more");
    } finally {
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    const el = paginationRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const nextCursor = threadsQuery.data?.threads.nextCursor ?? null;

        if (entry.isIntersecting && nextCursor && !loadingMore) {
          void loadMore();
        }
      },
      { root: null, rootMargin: "200px", threshold: 0 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threadsQuery.data?.threads.nextCursor, loadingMore, loadMore]);

  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader />
      {user ? (
        threadsQuery.error ? (
          <div className="px-6 py-8">
            <div
              className="rounded-lg border border-red-300 bg-red-50 p-4 text-red-700"
              role="alert"
            >
              <p className="mb-4">
                {threadsQuery.error instanceof Error
                  ? threadsQuery.error.message
                  : "Failed to load threads."}
              </p>
              <Button onClick={() => threadsQuery.refetch()}>Retry</Button>
            </div>
          </div>
        ) : (
          <>
            <ThreadsSummary
              threadCount={threadsQuery.data?.threads.threads?.length ?? 0}
            />

            <ThreadGrid threads={threadsQuery.data?.threads.threads ?? []} />
            <div className="mx-auto max-w-5xl px-6 pb-8">
              {loadMoreError ? (
                <div className="mb-3 rounded-md border border-red-300 bg-red-50 p-3 text-red-700">
                  {loadMoreError}
                </div>
              ) : null}
              <div ref={paginationRef} />
            </div>
          </>
        )
      ) : (
        <LoginPrompt />
      )}
      {user && <MessageModal />}
    </div>
  );
};

export default Home;
