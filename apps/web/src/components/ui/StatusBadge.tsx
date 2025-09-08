import type { FC } from "react";
import { Status } from "@/graphql/generated/graphql";
import { cn } from "@/utils";

type StatusBadgeProps = {
  value?: Status | null;
  className?: string;
};

const labelForStatus = (s: Status) =>
  ({
    [Status.New]: "New",
    [Status.Triaged]: "Triaged",
    [Status.InProgress]: "In Progress",
    [Status.Resolved]: "Resolved",
    [Status.Closed]: "Closed"
  })[s];

const classForStatus = (s: Status) =>
  ({
    [Status.New]: "bg-gray-100 text-gray-700 border-gray-200",
    [Status.Triaged]: "bg-blue-50 text-blue-700 border-blue-200",
    [Status.InProgress]: "bg-amber-50 text-amber-700 border-amber-200",
    [Status.Resolved]: "bg-green-50 text-green-700 border-green-200",
    [Status.Closed]: "bg-slate-100 text-slate-700 border-slate-200"
  })[s];

export const StatusBadge: FC<StatusBadgeProps> = ({ value, className }) => {
  if (!value) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] uppercase tracking-wide",
        classForStatus(value),
        className
      )}
      title="Status"
    >
      {labelForStatus(value)}
    </span>
  );
};

export default StatusBadge;
