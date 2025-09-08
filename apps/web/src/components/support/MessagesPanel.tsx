import { type FC, useEffect, useRef } from "react";
import type { VirtualizerHandle } from "virtua";
import { Virtualizer } from "virtua";
import { MessageItem } from "@/components/MessageItem";
import { Spinner } from "@/components/ui/Spinner";
import type { MessagesQuery } from "@/graphql/generated/graphql";

type MessagesPanelProps = {
  activeThreadId: string | null;
  messages: NonNullable<MessagesQuery["messages"]>;
  loading: boolean;
};

export const MessagesPanel: FC<MessagesPanelProps> = ({
  activeThreadId,
  messages,
  loading
}) => {
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const virtRef = useRef<VirtualizerHandle | null>(null);

  useEffect(() => {
    if (!activeThreadId) {
      return;
    }
    requestAnimationFrame(() => {
      const idx = messages.length > 0 ? messages.length - 1 : 0;
      virtRef.current?.scrollToIndex(idx, { align: "end" });
    });
  }, [activeThreadId, messages.length]);

  return (
    <div
      className="min-h-0 flex-1 overflow-auto bg-white p-3"
      ref={scrollBodyRef}
    >
      {activeThreadId ? (
        loading && messages.length === 0 ? (
          <div className="flex h-full items-center justify-center p-4">
            <Spinner />
          </div>
        ) : messages.length > 0 ? (
          <Virtualizer overscan={6} ref={virtRef} scrollRef={scrollBodyRef}>
            {messages.map((m) => (
              <div
                className="group rounded-lg border border-transparent p-2 transition-colors hover:border-gray-200"
                key={m.id}
              >
                <MessageItem message={m} />
              </div>
            ))}
          </Virtualizer>
        ) : (
          <div className="flex items-center justify-center py-8 text-gray-500">
            No messages yet
          </div>
        )
      ) : (
        <div className="flex h-full items-center justify-center text-gray-500">
          Select a ticket to view conversation
        </div>
      )}
    </div>
  );
};

export default MessagesPanel;
