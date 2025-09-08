import type { FC } from "react";
import { CountMeta, MetaRow, TimestampMeta } from "@/components/support/Meta";
import { Avatar } from "@/components/ui/Avatar";
import Markdown from "@/components/ui/Markdown";
import PriorityBadge from "@/components/ui/PriorityBadge";
import StatusBadge from "@/components/ui/StatusBadge";
import TopicBadge from "@/components/ui/TopicBadge";
import type { ThreadFieldsFragment } from "@/graphql/generated/graphql";
import { cn } from "@/utils";

type TicketListItemProps = {
  thread: ThreadFieldsFragment;
  active?: boolean;
  onClick: () => void;
};

export const TicketListItem: FC<TicketListItemProps> = ({
  thread,
  active = false,
  onClick
}) => {
  const updatedAt = thread.latestMessage?.createdAt ?? thread.createdAt ?? "";
  const last = thread.latestMessage ?? null;

  return (
    <button
      className={cn(
        "w-full rounded-lg border p-3 text-left transition",
        active
          ? "border-blue-300 bg-blue-50"
          : "border-gray-200 bg-white hover:border-gray-300"
      )}
      onClick={onClick}
      title={thread.title ?? "Ticket"}
      type="button"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate text-gray-900">
            {thread.title ?? "Untitled ticket"}
          </div>
          {last ? (
            <div className="mt-1 mb-2 flex items-center gap-2 text-gray-600 text-xs">
              <Avatar author={last.author ?? null} size="sm" />
              <span className="line-clamp-1 truncate">
                <Markdown text={last.content ?? ""} />
              </span>
            </div>
          ) : null}
          <MetaRow>
            <TimestampMeta iso={updatedAt} />
            <CountMeta count={thread.messageCount ?? 0} label="msgs" />
          </MetaRow>
          <MetaRow className="mt-2">
            <StatusBadge value={thread.status} />
            <PriorityBadge value={thread.priority} />
            <TopicBadge value={thread.topic} />
          </MetaRow>
        </div>
      </div>
    </button>
  );
};

export default TicketListItem;
