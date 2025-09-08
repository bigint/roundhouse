import type { FC } from "react";
import { Priority } from "@/graphql/generated/graphql";
import { cn } from "@/utils";

type PriorityBadgeProps = {
  value?: Priority | null;
  className?: string;
};

const labelForPriority = (p: Priority) =>
  ({
    [Priority.Low]: "Low",
    [Priority.Medium]: "Medium",
    [Priority.High]: "High",
    [Priority.Urgent]: "Urgent"
  })[p];

const classForPriority = (p: Priority) =>
  ({
    [Priority.Low]: "bg-gray-50 text-gray-700 border-gray-200",
    [Priority.Medium]: "bg-blue-50 text-blue-700 border-blue-200",
    [Priority.High]: "bg-orange-50 text-orange-700 border-orange-200",
    [Priority.Urgent]: "bg-red-50 text-red-700 border-red-200"
  })[p];

export const PriorityBadge: FC<PriorityBadgeProps> = ({ value, className }) => {
  if (!value) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] uppercase tracking-wide",
        classForPriority(value),
        className
      )}
      title="Priority"
    >
      {labelForPriority(value)}
    </span>
  );
};

export default PriorityBadge;
