import {
  ChatBubbleLeftRightIcon,
  ChevronRightIcon,
  ClockIcon
} from "@heroicons/react/24/outline";
import { MessageItem } from "@/components/molecules/MessageItem";
import { useThreadUIStore } from "@/components/stores/thread";
import type {
  MessageFieldsFragment,
  ThreadFieldsFragment
} from "@/graphql/generated/graphql";
import { DATE_TIME_FORMAT, formatDate } from "@/utils/date";

type ThreadCardProps = {
  thread: ThreadFieldsFragment;
  message?: MessageFieldsFragment | undefined | null;
};

export const ThreadCard = ({ thread, message }: ThreadCardProps) => {
  const setActiveThreadId = useThreadUIStore((s) => s.setActiveThreadId);
  return (
    <button
      className="relative w-full overflow-hidden rounded-2xl border border-gray-200/70 bg-white/70 p-5 text-left shadow-sm backdrop-blur focus:outline-none focus:ring-4 focus:ring-indigo-200/40"
      onClick={() => setActiveThreadId((thread.id as string) || "")}
      type="button"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="min-w-0 truncate font-semibold text-gray-900 text-lg leading-tight">
            {thread.title ?? ""}
          </h3>
        </div>
        <div className="flex shrink-0 items-center gap-2 text-gray-500 text-xs">
          <span
            className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white/70 px-2 py-1"
            title={
              message
                ? `Updated ${formatDate(message.createdAt ?? "", DATE_TIME_FORMAT)}`
                : `Created ${formatDate(thread.createdAt ?? "", DATE_TIME_FORMAT)}`
            }
          >
            <ClockIcon aria-hidden className="size-3.5" />
            <time className="tabular-nums">
              {message
                ? formatDate(message.createdAt ?? "", DATE_TIME_FORMAT)
                : formatDate(thread.createdAt ?? "", DATE_TIME_FORMAT)}
            </time>
          </span>
          <span
            className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-gray-50 px-2 py-1 text-gray-700"
            title={`${thread.messageCount ?? 0} ${(thread.messageCount ?? 0) === 1 ? "message" : "messages"}`}
          >
            <ChatBubbleLeftRightIcon aria-hidden className="size-3.5" />
            <span className="tabular-nums">{thread.messageCount ?? 0}</span>
          </span>
        </div>
      </div>

      <div className="mt-4">
        {message ? (
          <div className="rounded-xl border border-gray-200/60 bg-white/50 p-3">
            <MessageItem
              align="center"
              message={message}
              singleLine
              timeVariant="time"
            />
          </div>
        ) : (
          <div className="flex items-center justify-between rounded-xl border border-gray-300/80 border-dashed bg-gray-50/70 p-4 text-gray-500 text-sm">
            <span>No messages yet</span>
            <span className="inline-flex items-center gap-1 text-indigo-600">
              <span className="font-medium text-xs">Open</span>
              <ChevronRightIcon aria-hidden className="size-4" />
            </span>
          </div>
        )}
      </div>
    </button>
  );
};
