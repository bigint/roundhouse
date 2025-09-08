import { SparklesIcon } from "@heroicons/react/24/outline";
import type { FC } from "react";
import { CountMeta, MetaRow, TimestampMeta } from "@/components/support/Meta";
import type { ThreadFieldsFragment } from "@/graphql/generated/graphql";

type ThreadHeaderProps = {
  thread: ThreadFieldsFragment | null;
  messagesCount: number;
  onSummarize?: () => void;
};

export const ThreadHeader: FC<ThreadHeaderProps> = ({
  thread,
  messagesCount,
  onSummarize
}) => (
  <div className="flex items-center justify-between border-gray-200 border-b bg-white px-5 py-3">
    <div className="min-w-0">
      <div className="truncate font-semibold text-gray-900">
        {thread?.title ?? "Select a ticket"}
      </div>
      {thread ? (
        <MetaRow>
          <TimestampMeta iso={thread.createdAt} />
          <CountMeta count={thread.messageCount ?? messagesCount} />
        </MetaRow>
      ) : (
        <div className="mt-0.5 text-gray-500 text-xs">
          Choose a ticket from the list
        </div>
      )}
    </div>
    {thread && onSummarize ? (
      <div className="ml-3 shrink-0">
        <button
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          onClick={onSummarize}
          title="Summarize thread"
          type="button"
        >
          <SparklesIcon className="h-5 w-5" />
        </button>
      </div>
    ) : null}
  </div>
);

export default ThreadHeader;
