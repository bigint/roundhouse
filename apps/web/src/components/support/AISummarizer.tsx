import { useSubscription } from "@apollo/client/react";
import { type FC, useEffect } from "react";
import { SummarizeThreadDocument } from "@/graphql/generated/graphql";
import { useThreadUIStore } from "@/store/thread";

type AISummarizerProps = {
  threadId: string;
};

export const AISummarizer: FC<AISummarizerProps> = ({ threadId }) => {
  const { draft, setDraft } = useThreadUIStore();

  useEffect(() => {
    setDraft("");
  }, [setDraft, threadId]);

  useSubscription(SummarizeThreadDocument, {
    onData: ({ data }) => {
      const chunk = data.data?.summarizeThread ?? "";
      if (chunk) {
        setDraft(draft + chunk);
      }
    },
    variables: { threadId }
  });

  return null;
};

export default AISummarizer;
