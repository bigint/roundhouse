import type { ThreadsResponse } from "@roundhouse/data/discord";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/atoms/Button";
import { LoginPrompt } from "@/components/molecules/LoginPrompt";
import { AppHeader } from "@/components/organisms/AppHeader";
import { MessageModal } from "@/components/organisms/MessageModal";
import { ThreadGrid } from "@/components/organisms/ThreadGrid";
import { ThreadsSummary } from "@/components/organisms/ThreadsSummary";
import { useAuth } from "@/hooks/useAuth";
import { useGlobalEvents } from "@/hooks/useGlobalEvents";
import { hono } from "@/utils/fetcher";

const Home = () => {
  const { user } = useAuth();
  useGlobalEvents(Boolean(user));
  const queryClient = useQueryClient();
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);
  const paginationRef = useRef<HTMLDivElement | null>(null);

  const threadsQuery = useQuery<ThreadsResponse>({
    enabled: Boolean(user),
    queryFn: () => hono.threads.get(),
    queryKey: ["threads"]
  });

  const loadMore = async () => {
    const nextCursor = queryClient.getQueryData<ThreadsResponse>([
      "threads"
    ])?.nextCursor;
    if (!nextCursor) return;

    setLoadingMore(true);
    setLoadMoreError(null);

    try {
      const res = await hono.threads.get({ cursor: nextCursor });

      queryClient.setQueryData<ThreadsResponse>(["threads"], (prev) => {
        const prevThreads = prev?.threads ?? [];
        const newOnes = res.threads.filter(
          (t) => !prevThreads.find((pt) => pt.id === t.id)
        );
        return {
          nextCursor: res.nextCursor,
          threads: [...prevThreads, ...newOnes]
        };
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
        const nextCursor = queryClient.getQueryData<ThreadsResponse>([
          "threads"
        ])?.nextCursor;

        if (entry.isIntersecting && nextCursor && !loadingMore) {
          void loadMore();
        }
      },
      { root: null, rootMargin: "200px", threshold: 0 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [queryClient, loadingMore, loadMore]);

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
              threadCount={threadsQuery.data?.threads?.length ?? 0}
            />
            <ThreadGrid threads={threadsQuery.data?.threads ?? []} />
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
