import { useMemo, useRef, useState } from "react";
import { VList, type VListHandle } from "virtua";
import { Spinner } from "@/components/Spinner";
import TicketListItem from "@/components/support/TicketListItem";
import type { ThreadFieldsFragment } from "@/graphql/generated/graphql";
import { useThreadUIStore } from "../stores/thread";

type Props = {
  threads: ThreadFieldsFragment[];
  loading: boolean;
  error?: unknown;
  totalCount?: number | null;
  hasMore?: boolean;
  loadingMore?: boolean;
  onLoadMore?: () => void;
};

export const TicketsSidebar = ({
  threads,
  loading,
  error,
  totalCount,
  hasMore = false,
  loadingMore = false,
  onLoadMore
}: Props) => {
  const vlistRef = useRef<VListHandle | null>(null);
  const [query, setQuery] = useState("");
  const activeThreadId = useThreadUIStore((s) => s.activeThreadId);
  const setActiveThreadId = useThreadUIStore((s) => s.setActiveThreadId);

  const filteredThreads = useMemo(
    () =>
      threads.filter((t) =>
        (t.title ?? "").toLowerCase().includes(query.trim().toLowerCase())
      ),
    [threads, query]
  );

  const handleScroll = () => {
    if (!hasMore || loading || loadingMore) {
      return;
    }

    const v = vlistRef.current;
    if (!v) {
      return;
    }

    const threshold = 24; // px from bottom
    const offset = v.scrollOffset;
    const size = v.scrollSize;
    const viewport = v.viewportSize;
    if (offset + viewport >= size - threshold) {
      onLoadMore?.();
    }
  };

  return (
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
      {error ? (
        <div className="rounded-md border border-red-200 bg-red-50 p-3 text-red-700 text-sm">
          Failed to load tickets
        </div>
      ) : loading ? (
        <div className="flex h-full items-center justify-center p-4">
          <Spinner />
        </div>
      ) : filteredThreads.length === 0 ? (
        <div className="rounded-md border border-gray-200 border-dashed p-6 text-center text-gray-500">
          No tickets yet
        </div>
      ) : (
        <VList
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1"
          count={filteredThreads.length + (loadingMore ? 1 : 0)}
          onScroll={handleScroll}
          overscan={6}
          ref={vlistRef}
        >
          {(index) => {
            const isLoader = loadingMore && index === filteredThreads.length;
            if (isLoader) {
              return (
                <div className="flex w-full items-center justify-center py-3 text-gray-600 text-sm">
                  <span className="inline-flex items-center gap-2">
                    <Spinner className="size-3" /> Loading more...
                  </span>
                </div>
              );
            }
            const t = filteredThreads[index];

            if (!t) {
              return <div />;
            }

            return (
              <div className="py-2">
                <TicketListItem
                  active={(t.id ?? "") === (activeThreadId ?? "")}
                  onClick={() => setActiveThreadId((t.id as string) || "")}
                  thread={t}
                />
              </div>
            );
          }}
        </VList>
      )}
      <div className="mt-3 text-gray-500 text-xs">
        Showing {filteredThreads.length} of {totalCount} total
      </div>
    </aside>
  );
};

export default TicketsSidebar;
