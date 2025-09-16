import { useMutation } from "@apollo/client/react";
import type { FC } from "react";
import GenericSelect from "@/components/ui/Select";
import { SetThreadTopicDocument, Topic } from "@/graphql/generated/graphql";

type SetThreadTopicProps = {
  threadId: string;
  value: Topic | null | undefined;
};

const labelForTopic = (t: Topic) =>
  ({
    [Topic.Feedback]: "Feedback",
    [Topic.Community]: "Community",
    [Topic.Templates]: "Templates",
    [Topic.Questions]: "Questions",
    [Topic.Privacy]: "Privacy",
    [Topic.Abuse]: "Abuse",
    [Topic.BugBounty]: "Bug Bounty",
    [Topic.Billing]: "Billing"
  })[t];

const SetThreadTopic: FC<SetThreadTopicProps> = ({ threadId, value }) => {
  const [mutate, { loading }] = useMutation(SetThreadTopicDocument);

  const onChange = async (next: Topic) => {
    try {
      await mutate({ variables: { threadId, topic: next } });
    } catch (error) {
      console.error("Failed to update thread topic", error);
    }
  };

  return (
    <div className="inline-flex items-center gap-2 text-gray-600 text-xs">
      <span className="hidden text-gray-500 sm:inline">Topic</span>
      <GenericSelect
        ariaLabel="Set thread topic"
        disabled={loading}
        items={Object.values(Topic).map((t) => ({
          label: labelForTopic(t),
          value: t
        }))}
        onValueChange={(v) => onChange(v as Topic)}
        placeholder="Select"
        value={value ?? undefined}
      />
    </div>
  );
};

export default SetThreadTopic;
