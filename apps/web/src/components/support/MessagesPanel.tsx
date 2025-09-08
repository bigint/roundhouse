import { useQuery } from "@apollo/client/react";
import { TicketIcon } from "@heroicons/react/24/outline";
import { type FC, useEffect, useRef } from "react";
import type { VirtualizerHandle } from "virtua";
import { Virtualizer } from "virtua";
import { MessageItem } from "@/components/MessageItem";
import { Spinner } from "@/components/ui/Spinner";
import { MessagesDocument } from "@/graphql/generated/graphql";
import { useThreadUIStore } from "@/store/thread";

export const MessagesPanel: FC = () => {
  const { activeThreadId } = useThreadUIStore();
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const virtRef = useRef<VirtualizerHandle | null>(null);

  const { data: messagesData, loading } = useQuery(MessagesDocument, {
    skip: !activeThreadId,
    variables: { threadId: activeThreadId as string }
  });

  const messages = messagesData?.messages ?? [];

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
        <div className="flex h-full flex-col items-center justify-center gap-y-3 font-bold text-gray-500 text-xl">
          <TicketIcon className="size-16" />
          <div>Select a ticket to view conversation</div>
        </div>
      )}
    </div>
  );
};

export default MessagesPanel;
