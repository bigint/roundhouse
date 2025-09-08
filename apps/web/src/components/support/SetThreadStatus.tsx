import { useMutation } from "@apollo/client/react";
import type { FC } from "react";
import { SetThreadStatusDocument, Status } from "@/graphql/generated/graphql";

type SetThreadStatusProps = {
  threadId: string;
  value: Status | null | undefined;
};

const STATUS_OPTIONS: Status[] = [
  Status.New,
  Status.Triaged,
  Status.InProgress,
  Status.Resolved,
  Status.Closed
];

const labelForStatus = (s: Status) =>
  ({
    [Status.New]: "New",
    [Status.Triaged]: "Triaged",
    [Status.InProgress]: "In Progress",
    [Status.Resolved]: "Resolved",
    [Status.Closed]: "Closed"
  })[s];

export const SetThreadStatus: FC<SetThreadStatusProps> = ({
  threadId,
  value
}) => {
  const [mutate, { loading }] = useMutation(SetThreadStatusDocument);

  const onChange = async (next: Status) => {
    await mutate({
      update: (cache) => {
        const id = cache.identify({ __typename: "Thread", id: threadId });
        if (!id) return;
        cache.modify({
          fields: {
            status: () => next
          },
          id
        });
      },
      variables: { status: next, threadId }
    });
  };

  return (
    <label className="inline-flex items-center gap-2 text-gray-600 text-xs">
      <span className="text-gray-500">Status</span>
      <select
        aria-label="Set thread status"
        className="h-8 rounded-md border border-gray-300 bg-white px-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-100"
        disabled={loading}
        onChange={(e) => onChange(e.target.value as Status)}
        value={value ?? ""}
      >
        <option disabled value="">
          Select
        </option>
        {STATUS_OPTIONS.map((s) => (
          <option key={s} value={s}>
            {labelForStatus(s)}
          </option>
        ))}
      </select>
    </label>
  );
};

export default SetThreadStatus;
