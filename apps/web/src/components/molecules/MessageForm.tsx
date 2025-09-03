import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { z } from "zod";
import { Button } from "@/components/atoms/Button";
import { useThreadUIStore } from "@/components/stores/thread";
import { hono } from "@/utils/fetcher";

const messageInputSchema = z.object({
  content: z.string().trim().min(1, "Message cannot be empty")
});

export const MessageForm = () => {
  const draft = useThreadUIStore((s) => s.draft);
  const setDraft = useThreadUIStore((s) => s.setDraft);
  const activeThreadId = useThreadUIStore((s) => s.activeThreadId);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const resizeTextarea = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 400)}px`;
  };

  useEffect(() => {
    resizeTextarea();
  }, [draft]);

  const sendMutation = useMutation({
    mutationFn: async (content: string) => {
      if (!activeThreadId) throw new Error("No active thread");
      return hono.threads.messages.post({ id: activeThreadId }, { content });
    },
    onSuccess: () => setDraft("")
  });

  return (
    <form
      className="flex items-center gap-2 border-gray-200 border-t p-4"
      onSubmit={(e) => {
        e.preventDefault();
        const parsed = messageInputSchema.safeParse({ content: draft });
        if (!parsed.success) return;
        sendMutation.mutate(parsed.data.content);
      }}
    >
      <textarea
        className="max-h-[400px] min-h-10 flex-1 resize-none rounded-md border border-gray-300 px-3 py-2 text-sm leading-5 focus:outline-none focus:ring-2 focus:ring-blue-500"
        onChange={(e) => {
          setDraft(e.target.value);
          resizeTextarea();
        }}
        onFocus={resizeTextarea}
        placeholder="Type a message to send as bot..."
        ref={textareaRef}
        rows={1}
        value={draft}
      />
      <Button
        disabled={
          sendMutation.isPending ||
          !messageInputSchema.safeParse({ content: draft }).success
        }
        title="Send as Bot"
        type="submit"
      >
        {sendMutation.isPending ? "Sending" : "Send"}
      </Button>
    </form>
  );
};
