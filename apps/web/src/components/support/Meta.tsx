import {
  ChatBubbleLeftRightIcon,
  ClockIcon
} from "@heroicons/react/24/outline";
import type { FC, ReactNode } from "react";
import { cn } from "@/utils";
import { formatTimeAgo } from "@/utils/date";

type MetaRowProps = {
  children: ReactNode;
  className?: string;
};

export const MetaRow: FC<MetaRowProps> = ({ children, className }) => (
  <div
    className={cn(
      "mt-0.5 flex flex-wrap items-center gap-3 text-gray-500 text-xs",
      className
    )}
  >
    {children}
  </div>
);

type TimestampMetaProps = {
  iso?: string | null;
};

export const TimestampMeta: FC<TimestampMetaProps> = ({ iso }) => (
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

type CountMetaProps = {
  count?: number | null;
  label?: string;
};

export const CountMeta: FC<CountMetaProps> = ({
  count,
  label = "messages"
}) => (
  <span className="inline-flex items-center gap-1">
    <ChatBubbleLeftRightIcon aria-hidden className="size-3" />
    <span className="tabular-nums">{count ?? 0}</span>
    <span>{label}</span>
  </span>
);
