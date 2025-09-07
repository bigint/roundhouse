import { CountMeta, MetaRow, TimestampMeta } from "@/components/support/Meta";
import type { ThreadFieldsFragment } from "@/graphql/generated/graphql";

type Props = {
  thread: ThreadFieldsFragment;
  active?: boolean;
  onClick: () => void;
};

export const TicketListItem = ({ thread, active = false, onClick }: Props) => {
  const updatedAt = thread.latestMessage?.createdAt ?? thread.createdAt ?? "";
  return (
    <button
      className={[
        "w-full rounded-lg border p-3 text-left transition",
        active
          ? "border-blue-300 bg-blue-50"
          : "border-gray-200 bg-white hover:border-gray-300"
      ].join(" ")}
      onClick={onClick}
      title={thread.title ?? "Ticket"}
      type="button"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate font-medium text-gray-900">
            {thread.title ?? "Untitled ticket"}
          </div>
          <MetaRow>
            <TimestampMeta iso={updatedAt} />
            <CountMeta count={thread.messageCount ?? 0} label="msgs" />
          </MetaRow>
        </div>
      </div>
    </button>
  );
};

export default TicketListItem;
