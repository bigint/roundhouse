import type { FC } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { BotBadge } from "@/components/ui/BotBadge";
import Markdown from "@/components/ui/Markdown";
import type { MessageFieldsFragment } from "@/graphql/generated/graphql";
import { formatTimeAgo } from "@/utils/date";

type MessageItemProps = {
  message: MessageFieldsFragment;
};

export const MessageItem: FC<MessageItemProps> = ({ message }) => (
  <div className="flex items-start gap-3">
    <Avatar author={message.author} />
    <div>
      <div className="text-sm">
        <span className="font-medium">{message.author?.username}</span>
        <span className="ml-2 text-gray-400 text-xs">
          {formatTimeAgo(message.createdAt ?? "")}
        </span>
        {message.isBot ? <BotBadge /> : null}
      </div>
      <div className="mt-1 break-words text-sm">
        <Markdown text={message.content ?? ""} />
      </div>
    </div>
  </div>
);
