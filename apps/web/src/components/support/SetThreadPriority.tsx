import { useMutation } from "@apollo/client/react";
import type { FC } from "react";
import GenericSelect from "@/components/ui/Select";
import {
  Priority,
  SetThreadPriorityDocument
} from "@/graphql/generated/graphql";

type SetThreadPriorityProps = {
  threadId: string;
  value: Priority | null | undefined;
};

const PRIORITY_OPTIONS: Priority[] = [
  Priority.Low,
  Priority.Medium,
  Priority.High,
  Priority.Urgent
];

const labelForPriority = (p: Priority) =>
  ({
    [Priority.Low]: "Low",
    [Priority.Medium]: "Medium",
    [Priority.High]: "High",
    [Priority.Urgent]: "Urgent"
  })[p];

export const SetThreadPriority: FC<SetThreadPriorityProps> = ({
  threadId,
  value
}) => {
  const [mutate, { loading }] = useMutation(SetThreadPriorityDocument);

  const onChange = async (next: Priority) => {
    await mutate({
      update: (cache) => {
        const id = cache.identify({ __typename: "Thread", id: threadId });
        if (!id) return;
        cache.modify({
          fields: {
            priority: () => next
          },
          id
        });
      },
      variables: { priority: next, threadId }
    });
  };

  return (
    <div className="inline-flex items-center gap-2 text-gray-600 text-xs">
      <span className="text-gray-500">Priority</span>
      <GenericSelect
        ariaLabel="Set thread priority"
        disabled={loading}
        items={PRIORITY_OPTIONS.map((p) => ({
          label: labelForPriority(p),
          value: p
        }))}
        onValueChange={(v) => onChange(v as Priority)}
        placeholder="Select"
        value={value ?? undefined}
      />
    </div>
  );
};

export default SetThreadPriority;
