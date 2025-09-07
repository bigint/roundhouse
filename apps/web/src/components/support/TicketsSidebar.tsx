import { useEffect, useRef } from "react";
import { Virtualizer } from "virtua";
import { Spinner } from "@/components/Spinner";
import TicketListItem from "@/components/support/TicketListItem";
import type { ThreadFieldsFragment } from "@/graphql/generated/graphql";

type Props = {
  threads: ThreadFieldsFragment[];
  loading: boolean;
  error?: unknown;
  query: string;
  onQueryChange: (val: string) => void;
  activeThreadId: string | null;
  onSelect: (id: string) => void;
  totalCount?: number | null;
  hasMore?: boolean;
  loadingMore?: boolean;
  onLoadMore?: () => void;
};

export const TicketsSidebar = ({
  threads,
  loading,
  error,
  query,
  onQueryChange,
  activeThreadId,
  onSelect,
  totalCount,
  hasMore = false,
  loadingMore = false,
  onLoadMore
}: Props) => {
  const listRef = useRef<HTMLDivElement | null>(null);

  // Trigger fetching when scrolled near bottom; requires user scroll
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const threshold = 24; // px from bottom
    const onScroll = () => {
      if (!hasMore || loading || loadingMore) return;
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - threshold) {
        onLoadMore?.();
      }
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll as EventListener);
  }, [hasMore, loading, loadingMore, onLoadMore, threads.length]);

  return (
    <aside className="hidden w-[320px] flex-col border-gray-200 border-r bg-gray-50/60 p-4 sm:flex">
      <div className="mb-3 font-semibold text-gray-900">Tickets</div>
      <div className="mb-3">
        <input
          aria-label="Search tickets"
          className="h-9 w-full rounded-md border border-gray-300 bg-white px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search by title"
          type="text"
          value={query}
        />
      </div>
      <div className="mb-2 text-gray-500 text-xs">Results</div>
      <nav
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1"
        ref={listRef}
      >
        {error ? (
          <div className="rounded-md border border-red-200 bg-red-50 p-3 text-red-700 text-sm">
            Failed to load tickets
          </div>
        ) : loading ? (
          <div className="flex h-full items-center justify-center p-4">
            <Spinner />
          </div>
        ) : threads.length === 0 ? (
          <div className="rounded-md border border-gray-200 border-dashed p-6 text-center text-gray-500">
            No tickets yet
          </div>
        ) : (
          <Virtualizer overscan={6} scrollRef={listRef}>
            {threads.map((t) => (
              <div key={t.id} className="pb-2">
                <TicketListItem
                  active={(t.id ?? "") === (activeThreadId ?? "")}
                  onClick={() => onSelect((t.id as string) || "")}
                  thread={t}
                />
              </div>
            ))}
            {loadingMore ? (
              <div className="flex w-full items-center justify-center py-2 text-gray-600 text-sm">
                <span className="inline-flex items-center gap-2">
                  <Spinner className="size-3" /> Loading more...
                </span>
              </div>
            ) : null}
          </Virtualizer>
        )}
      </nav>
      <div className="mt-3 text-gray-500 text-xs">
        {typeof totalCount === "number"
          ? `Showing ${threads.length} of ${totalCount} total`
          : `${threads.length} total`}
      </div>
    </aside>
  );
};

export default TicketsSidebar;
