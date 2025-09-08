import { useMutation } from "@apollo/client/react";
import type { FC } from "react";
import GenericSelect from "@/components/ui/Select";
import { SetThreadTopicDocument, Topic } from "@/graphql/generated/graphql";

type SetThreadTopicProps = {
  threadId: string;
  value: Topic | null | undefined;
};

const TOPIC_OPTIONS: Topic[] = [
  Topic.Feedback,
  Topic.Community,
  Topic.Templates,
  Topic.Questions,
  Topic.Privacy,
  Topic.Abuse,
  Topic.BugBounty,
  Topic.Billing
];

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

export const SetThreadTopic: FC<SetThreadTopicProps> = ({
  threadId,
  value
}) => {
  const [mutate, { loading }] = useMutation(SetThreadTopicDocument);

  const onChange = async (next: Topic) => {
    await mutate({
      update: (cache) => {
        const id = cache.identify({ __typename: "Thread", id: threadId });
        if (!id) return;
        cache.modify({
          fields: { topic: () => next },
          id
        });
      },
      variables: { threadId, topic: next }
    });
  };

  return (
    <div className="inline-flex items-center gap-2 text-gray-600 text-xs">
      <span className="text-gray-500">Topic</span>
      <GenericSelect
        ariaLabel="Set thread topic"
        disabled={loading}
        items={TOPIC_OPTIONS.map((t) => ({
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
