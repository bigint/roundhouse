import { useState } from "react";
import { ThreadCard } from "@/components/organisms/ThreadCard";
import type { ThreadFieldsFragment } from "@/graphql/generated/graphql";

type ThreadGridProps = {
  threads: ThreadFieldsFragment[];
};

export const ThreadGrid = ({ threads }: ThreadGridProps) => {
  const [query, setQuery] = useState("");
  const filteredThreads = threads.filter((t) =>
    (t.title ?? "").toLowerCase().includes(query.toLowerCase())
  );

  return (
    <section className="px-6 py-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-4 flex items-start justify-between">
          <h2 className="font-bold text-xl">Live Threads</h2>
          <div className="flex flex-col items-end">
            <input
              className="mb-1 h-8 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-50"
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search threads..."
              type="text"
              value={query}
            />
          </div>
        </div>
        {filteredThreads.length === 0 ? (
          <div className="rounded-lg border border-gray-300 border-dashed p-8 text-center text-gray-500">
            Waiting for new threads/messages
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {filteredThreads.map((t) => (
              <ThreadCard key={t.id} message={t.latestMessage} thread={t} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
