import { ThreadListItemSkeleton } from "@/components/support/Skeletons";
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
};

export const TicketsSidebar = ({
  threads,
  loading,
  error,
  query,
  onQueryChange,
  activeThreadId,
  onSelect
}: Props) => {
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
      <nav className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain pr-1">
        {error ? (
          <div className="rounded-md border border-red-200 bg-red-50 p-3 text-red-700 text-sm">
            Failed to load tickets
          </div>
        ) : loading ? (
          <div className="space-y-2 py-1">
            {Array.from({ length: 8 }).map((_, i) => (
              <ThreadListItemSkeleton key={i} />
            ))}
          </div>
        ) : threads.length === 0 ? (
          <div className="rounded-md border border-gray-200 border-dashed p-6 text-center text-gray-500">
            No tickets yet
          </div>
        ) : (
          threads.map((t) => (
            <TicketListItem
              active={(t.id ?? "") === (activeThreadId ?? "")}
              key={t.id}
              onClick={() => onSelect((t.id as string) || "")}
              thread={t}
            />
          ))
        )}
      </nav>
      <div className="mt-3 text-gray-500 text-xs">{threads.length} total</div>
    </aside>
  );
};

export default TicketsSidebar;
