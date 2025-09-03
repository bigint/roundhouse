import { useEffect, useMemo, useRef } from "react";
import { useTypingStore } from "@/store/typingStore";

type Props = { threadId: string | null };

const EMPTY: Record<string, unknown> = Object.freeze({});

export const TypingIndicator = ({ threadId }: Props) => {
  const record = useTypingStore((s) =>
    threadId ? (s.typing[threadId] ?? (EMPTY as any)) : (EMPTY as any)
  );

  const users = useMemo(() => {
    return Object.values(record as any).map(
      (t: any) =>
        t.user as {
          id: string;
          username: string;
        }
    );
  }, [record]);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!users || users.length === 0) return;
    requestAnimationFrame(() => {
      bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    });
  }, [users?.length]);

  if (!users || users.length === 0) return <div ref={bottomRef} />;

  return (
    <div className="px-2 pt-1 pb-2 text-gray-500 text-xs" ref={bottomRef}>
      {users.length === 1 && <span>{users[0]?.username} is typing…</span>}
      {users.length === 2 && (
        <span>
          {users[0]?.username} and {users[1]?.username} are typing…
        </span>
      )}
      {users.length > 2 && (
        <span>
          {users[0]?.username}, {users[1]?.username} and {users.length - 2}{" "}
          others are typing…
        </span>
      )}
    </div>
  );
};
