import { CountMeta, MetaRow, TimestampMeta } from "@/components/support/Meta";
import type { ThreadFieldsFragment } from "@/graphql/generated/graphql";

type Props = {
  thread: ThreadFieldsFragment | null;
  messagesCount: number;
};

export const ThreadHeader = ({ thread, messagesCount }: Props) => (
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
  </div>
);

export default ThreadHeader;
