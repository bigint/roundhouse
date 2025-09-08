import { useMutation } from "@apollo/client/react";
import type { FC } from "react";
import GenericSelect from "@/components/ui/Select";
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
    <div className="inline-flex items-center gap-2 text-gray-600 text-xs">
      <span className="text-gray-500">Status</span>
      <GenericSelect
        ariaLabel="Set thread status"
        disabled={loading}
        items={STATUS_OPTIONS.map((s) => ({
          label: labelForStatus(s),
          value: s
        }))}
        onValueChange={(v) => onChange(v as Status)}
        placeholder="Select"
        value={value ?? undefined}
      />
    </div>
  );
};

export default SetThreadStatus;
