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

const labelForPriority = (p: Priority) =>
  ({
    [Priority.Low]: "Low",
    [Priority.Medium]: "Medium",
    [Priority.High]: "High",
    [Priority.Urgent]: "Urgent"
  })[p];

const SetThreadPriority: FC<SetThreadPriorityProps> = ({ threadId, value }) => {
  const [mutate, { loading }] = useMutation(SetThreadPriorityDocument);

  const onChange = async (next: Priority) => {
    try {
      await mutate({ variables: { priority: next, threadId } });
    } catch (error) {
      console.error("Failed to update thread priority", error);
    }
  };

  return (
    <div className="inline-flex items-center gap-2 text-gray-600 text-xs">
      <span className="hidden text-gray-500 sm:inline">Priority</span>
      <GenericSelect
        ariaLabel="Set thread priority"
        disabled={loading}
        items={Object.values(Priority).map((p) => ({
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
