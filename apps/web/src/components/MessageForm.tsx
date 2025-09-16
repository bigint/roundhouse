import { useMutation } from "@apollo/client/react";
import { type FC, useEffect, useRef } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { SendMessageDocument } from "@/graphql/generated/graphql";
import { useThreadUIStore } from "@/store/thread";

const messageInputSchema = z.object({
  content: z.string().trim().min(1, "Message cannot be empty")
});

export const MessageForm: FC = () => {
  const { draft, setDraft, activeThreadId } = useThreadUIStore();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const resizeTextarea = () => {
    const el = textareaRef.current;
    if (!el) {
      return;
    }
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 400)}px`;
  };

  useEffect(() => {
    resizeTextarea();
  }, [draft]);

  const [sendMutation, sendState] = useMutation(SendMessageDocument, {
    onCompleted: () => setDraft("")
  });

  return (
    <form
      className="flex items-center gap-2 border-gray-200 border-t p-4"
      onSubmit={(e) => {
        e.preventDefault();
        const parsed = messageInputSchema.safeParse({ content: draft });
        if (!parsed.success) {
          return;
        }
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
        placeholder="Type a message to send as the bot..."
        ref={textareaRef}
        rows={1}
        value={draft}
      />
      <Button
        disabled={
          sendState.loading ||
          !messageInputSchema.safeParse({ content: draft }).success
        }
        title="Send as the bot"
        type="submit"
      >
        {sendState.loading ? "Sending" : "Send"}
      </Button>
    </form>
  );
};
