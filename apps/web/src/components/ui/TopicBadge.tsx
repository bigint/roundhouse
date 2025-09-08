import { TagIcon } from "@heroicons/react/24/outline";
import type { FC } from "react";
import { Topic } from "@/graphql/generated/graphql";
import { cn } from "@/utils";

type TopicBadgeProps = {
  value?: Topic | null;
  className?: string;
};

const labelForTopic = (t: Topic) =>
  ({
    [Topic.Feedback]: "Feedback",
    [Topic.Community]: "Community",
    [Topic.Templates]: "Templates",
    [Topic.Questions]: "Questions",
    [Topic.Privacy]: "Privacy",
    [Topic.Abuse]: "Abuse",
    [Topic.BugBounty]: "Bug Bounty",
    [Topic.Billing]: "Billing"
  })[t];

const classForTopic = (t: Topic) =>
  ({
    [Topic.Feedback]: "bg-purple-50 text-purple-700 border-purple-200",
    [Topic.Community]: "bg-green-50 text-green-700 border-green-200",
    [Topic.Templates]: "bg-amber-50 text-amber-700 border-amber-200",
    [Topic.Questions]: "bg-cyan-50 text-cyan-700 border-cyan-200",
    [Topic.Privacy]: "bg-gray-50 text-gray-700 border-gray-200",
    [Topic.Abuse]: "bg-pink-50 text-pink-700 border-pink-200",
    [Topic.BugBounty]: "bg-indigo-50 text-indigo-700 border-indigo-200",
    [Topic.Billing]: "bg-teal-50 text-teal-700 border-teal-200"
  })[t];

export const TopicBadge: FC<TopicBadgeProps> = ({ value, className }) => {
  if (!value) return null;
  return (
    <span
      className={cn(
        "flex items-center gap-x-1 rounded border px-1.5 py-0.5 text-[8px] uppercase tracking-wide",
        classForTopic(value),
        className
      )}
      title="Topic"
    >
      <TagIcon className="size-2.5" />
      {labelForTopic(value)}
    </span>
  );
};

export default TopicBadge;
