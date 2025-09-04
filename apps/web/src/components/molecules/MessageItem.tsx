import { Avatar } from "@/components/atoms/Avatar";
import { BotBadge } from "@/components/atoms/BotBadge";
import Markdown from "@/components/molecules/Markdown";
import type { MessageFieldsFragment } from "@/graphql/generated/graphql";
import { cn } from "@/utils";
import { DATE_TIME_FORMAT, formatDate, TIME_FORMAT } from "@/utils/date";

type MessageItemProps = {
  message: MessageFieldsFragment;
  timeVariant?: "time" | "datetime";
  align?: "start" | "center";
  singleLine?: boolean;
};

export const MessageItem = ({
  message,
  timeVariant = "time",
  align = "start",
  singleLine = false
}: MessageItemProps) => (
  <div
    className={cn(
      "flex gap-3",
      align === "center" ? "items-center" : "items-start"
    )}
  >
    <Avatar author={message.author} />
    <div>
      <div className="text-sm">
        <span className="font-medium">{message.author?.username}</span>
        <span className="ml-2 text-gray-400 text-xs">
          {timeVariant === "datetime"
            ? formatDate(message.createdAt ?? "", DATE_TIME_FORMAT)
            : formatDate(message.createdAt ?? "", TIME_FORMAT)}
        </span>
        {message.isBot ? <BotBadge /> : null}
      </div>
      <div
        className={cn("mt-1 break-words text-sm", singleLine && "line-clamp-1")}
      >
        <Markdown text={message.content ?? ""} />
      </div>
    </div>
  </div>
);
