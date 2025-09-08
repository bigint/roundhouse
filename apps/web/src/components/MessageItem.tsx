import type { FC } from "react";
import DeleteMessageButton from "@/components/support/DeleteMessageButton";
import { Avatar } from "@/components/ui/Avatar";
import { BotBadge } from "@/components/ui/BotBadge";
import Markdown from "@/components/ui/Markdown";
import type { MessageFieldsFragment } from "@/graphql/generated/graphql";
import { formatTimeAgo } from "@/utils/date";

type MessageItemProps = {
  message: MessageFieldsFragment;
};

export const MessageItem: FC<MessageItemProps> = ({ message }) => (
  <div className="group flex items-start gap-3">
    <Avatar author={message.author} />
    <div className="min-w-0">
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
    <div className="mt-0.5 ml-auto opacity-0 transition-opacity group-hover:opacity-100">
      <DeleteMessageButton
        messageId={(message.id as string) || ""}
        threadId={(message.threadId as string) || ""}
      />
    </div>
  </div>
);
