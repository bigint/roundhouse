import { useSubscription } from "@apollo/client/react";
import { type FC, useEffect } from "react";
import { SummarizeThreadDocument } from "@/graphql/generated/graphql";
import { useThreadUIStore } from "@/store/thread";

export const AISummarizer: FC = () => {
  const { draft, setDraft, activeThreadId } = useThreadUIStore();

  useEffect(() => {
    setDraft("");
  }, [setDraft, activeThreadId]);

  useSubscription(SummarizeThreadDocument, {
    onData: ({ data }) => {
      const chunk = data.data?.summarizeThread ?? "";
      if (chunk) {
        setDraft(draft + chunk);
      }
    },
    variables: { threadId: activeThreadId as string }
  });

  return null;
};

export default AISummarizer;
