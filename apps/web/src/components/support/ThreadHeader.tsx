import { SparklesIcon } from "@heroicons/react/24/outline";
import type { FC } from "react";
import { CountMeta, MetaRow, TimestampMeta } from "@/components/support/Meta";
import SetThreadPriority from "@/components/support/SetThreadPriority";
import SetThreadStatus from "@/components/support/SetThreadStatus";
import SetThreadTopic from "@/components/support/SetThreadTopic";
import type { ThreadFieldsFragment } from "@/graphql/generated/graphql";
import PriorityBadge from "../ui/PriorityBadge";
import StatusBadge from "../ui/StatusBadge";
import TopicBadge from "../ui/TopicBadge";

type ThreadHeaderProps = {
  thread: ThreadFieldsFragment | null;
  messagesCount: number;
  onSummarize?: () => void;
};

const ThreadHeader: FC<ThreadHeaderProps> = ({
  thread,
  messagesCount,
  onSummarize
}) => (
  <div className="flex flex-col gap-2 border-gray-200 border-b bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
    <div className="min-w-0">
      <div className="truncate font-semibold text-gray-900">
        {thread?.title ?? "Select a ticket"}
      </div>
      {thread ? (
        <MetaRow>
          <TimestampMeta iso={thread.createdAt} />
          <CountMeta count={thread.messageCount ?? messagesCount} />
          <StatusBadge value={thread.status} />
          <PriorityBadge value={thread.priority} />
          <TopicBadge value={thread.topic} />
        </MetaRow>
      ) : (
        <div className="mt-0.5 text-gray-500 text-xs">
          Choose a ticket from the list
        </div>
      )}
    </div>
    {thread ? (
      <div className="ml-0 flex shrink-0 flex-wrap items-center gap-2 sm:ml-3 sm:gap-3">
        <SetThreadStatus threadId={thread.id || ""} value={thread.status} />
        <SetThreadPriority threadId={thread.id || ""} value={thread.priority} />
        <SetThreadTopic threadId={thread.id || ""} value={thread.topic} />
        {onSummarize ? (
          <button
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            onClick={onSummarize}
            title="Summarize thread"
            type="button"
          >
            <SparklesIcon className="h-5 w-5" />
          </button>
        ) : null}
      </div>
    ) : null}
  </div>
);

export default ThreadHeader;
