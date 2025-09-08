import { useMutation } from "@apollo/client/react";
import type { FC } from "react";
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
    <label className="inline-flex items-center gap-2 text-gray-600 text-xs">
      <span className="text-gray-500">Priority</span>
      <select
        aria-label="Set thread priority"
        className="h-8 rounded-md border border-gray-300 bg-white px-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-100"
        disabled={loading}
        onChange={(e) => onChange(e.target.value as Priority)}
        value={value ?? ""}
      >
        <option disabled value="">
          Select
        </option>
        {PRIORITY_OPTIONS.map((p) => (
          <option key={p} value={p}>
            {labelForPriority(p)}
          </option>
        ))}
      </select>
    </label>
  );
};

export default SetThreadPriority;
