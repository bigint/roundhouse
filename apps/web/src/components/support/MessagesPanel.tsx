import { useEffect, useRef } from "react";
import type { VirtualizerHandle } from "virtua";
import { Virtualizer } from "virtua";
import { MessageItem } from "@/components/MessageItem";
import { MessageSkeleton } from "@/components/support/Skeletons";
import type { MessagesQuery } from "@/graphql/generated/graphql";

type Props = {
  activeThreadId: string | null;
  messages: NonNullable<MessagesQuery["messages"]>;
  loading: boolean;
};

export const MessagesPanel = ({ activeThreadId, messages, loading }: Props) => {
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const virtRef = useRef<VirtualizerHandle | null>(null);

  useEffect(() => {
    if (!activeThreadId) return;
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
        <Virtualizer overscan={6} ref={virtRef} scrollRef={scrollBodyRef}>
          {messages.map((m) => (
            <div className="rounded-lg p-2" key={m.id}>
              <MessageItem message={m} timeVariant="datetime" />
            </div>
          ))}
        </Virtualizer>
      ) : (
        <div className="flex h-full items-center justify-center text-gray-500">
          Select a ticket to view conversation
        </div>
      )}
      {loading && messages.length === 0 ? (
        <div className="space-y-2 py-1">
          {Array.from({ length: 10 }).map((_, i) => (
            <MessageSkeleton key={i} />
          ))}
        </div>
      ) : null}
      {activeThreadId && messages.length === 0 && !loading ? (
        <div className="flex items-center justify-center py-8 text-gray-500">
          No messages yet
        </div>
      ) : null}
    </div>
  );
};

export default MessagesPanel;
