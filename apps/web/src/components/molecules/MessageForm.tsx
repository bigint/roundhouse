import { useMutation } from "@apollo/client/react";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/atoms/Button";
import { useThreadUIStore } from "@/components/stores/thread";
import { SendMessageDocument } from "@/graphql/generated/graphql";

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

  const [sendMutation, sendState] = useMutation(SendMessageDocument, {
    onCompleted: () => {
      setDraft("");
      toast.success("Message sent");
    },
    onError: () => toast.error("Failed to send message")
  });

  return (
    <form
      className="flex items-center gap-2 border-gray-200 border-t p-4"
      onSubmit={(e) => {
        e.preventDefault();
        const parsed = messageInputSchema.safeParse({ content: draft });
        if (!parsed.success) return;
        sendMutation({
          variables: {
            content: parsed.data.content,
            threadId: activeThreadId as string
          }
        });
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
          sendState.loading ||
          !messageInputSchema.safeParse({ content: draft }).success
        }
        title="Send as Bot"
        type="submit"
      >
        {sendState.loading ? "Sending" : "Send"}
      </Button>
    </form>
  );
};
