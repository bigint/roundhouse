import type { ReactNode } from "react";
import { useEventsStore } from "@/store/eventsStore";
import { cn } from "@/utils";

type MiniCardProps = {
  children: ReactNode;
};

const MiniCard = ({ children }: MiniCardProps) => (
  <div className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 font-medium text-gray-700 text-xs shadow-sm">
    {children}
  </div>
);

type ThreadsSummaryProps = {
  threadCount: number;
};

export const ThreadsSummary = ({ threadCount }: ThreadsSummaryProps) => {
  const connected = useEventsStore((s) => s.globalConnected);

  return (
    <section className="mt-4 px-6 sm:mt-6">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-3">
        <MiniCard>
          <span
            className={cn(
              "h-2 w-2 rounded-full",
              connected ? "bg-green-500" : "bg-red-500"
            )}
          />
          {connected ? "Connected" : "Connecting"}
        </MiniCard>
        <MiniCard>
          Threads
          <span className="rounded bg-gray-100 px-2 py-0.5 font-semibold text-[11px]">
            {threadCount}
          </span>
        </MiniCard>
      </div>
    </section>
  );
};
