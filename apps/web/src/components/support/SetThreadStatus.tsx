import { useMutation } from "@apollo/client/react";
import type { FC } from "react";
import GenericSelect from "@/components/ui/Select";
import { SetThreadStatusDocument, Status } from "@/graphql/generated/graphql";

type SetThreadStatusProps = {
  threadId: string;
  value: Status | null | undefined;
};

const labelForStatus = (s: Status) =>
  ({
    [Status.New]: "New",
    [Status.Triaged]: "Triaged",
    [Status.InProgress]: "In Progress",
    [Status.Resolved]: "Resolved",
    [Status.Closed]: "Closed"
  })[s];

const SetThreadStatus: FC<SetThreadStatusProps> = ({ threadId, value }) => {
  const [mutate, { loading }] = useMutation(SetThreadStatusDocument);

  const onChange = async (next: Status) => {
    try {
      await mutate({ variables: { status: next, threadId } });
    } catch (error) {
      console.error("Failed to update thread status", error);
    }
  };

  return (
    <div className="inline-flex items-center gap-2 text-gray-600 text-xs">
      <span className="hidden text-gray-500 sm:inline">Status</span>
      <GenericSelect
        ariaLabel="Set thread status"
        disabled={loading}
        items={Object.values(Status).map((s) => ({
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
