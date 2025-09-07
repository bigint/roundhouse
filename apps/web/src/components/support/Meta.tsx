import {
  ChatBubbleLeftRightIcon,
  ClockIcon
} from "@heroicons/react/24/outline";
import { formatTimeAgo } from "@/utils/date";

export const MetaRow = ({ children }: { children: React.ReactNode }) => (
  <div className="mt-0.5 flex flex-wrap items-center gap-3 text-gray-500 text-xs">
    {children}
  </div>
);

export const TimestampMeta = ({ iso }: { iso?: string | null }) => (
  <span className="inline-flex items-center gap-1">
    <ClockIcon aria-hidden className="size-3" />
    <time
      className="tabular-nums"
      dateTime={iso ?? undefined}
      title={formatTimeAgo(iso ?? "")}
    >
      {formatTimeAgo(iso ?? "")}
    </time>
  </span>
);

export const CountMeta = ({
  count,
  label = "messages"
}: {
  count?: number | null;
  label?: string;
}) => (
  <span className="inline-flex items-center gap-1">
    <ChatBubbleLeftRightIcon aria-hidden className="size-3" />
    <span className="tabular-nums">{count ?? 0}</span>
    <span>{label}</span>
  </span>
);
