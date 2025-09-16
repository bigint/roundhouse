import { useMutation } from "@apollo/client/react";
import { TrashIcon } from "@heroicons/react/24/outline";
import type { FC } from "react";
import { DeleteMessageDocument } from "@/graphql/generated/graphql";

type DeleteMessageButtonProps = {
  threadId: string;
  messageId: string;
};

const DeleteMessageButton: FC<DeleteMessageButtonProps> = ({
  threadId,
  messageId
}) => {
  const [mutate, { loading }] = useMutation(DeleteMessageDocument);

  const onDelete = async () => {
    try {
      await mutate({ variables: { messageId, threadId } });
    } catch (error) {
      console.error("Failed to delete message", error);
    }
  };

  return (
    <button
      aria-label="Delete message"
      className="inline-flex h-6 w-6 items-center justify-center rounded-md text-gray-400 hover:bg-gray-100 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50"
      disabled={loading}
      onClick={onDelete}
      title="Delete message"
      type="button"
    >
      <TrashIcon className="h-4 w-4" />
    </button>
  );
};

export default DeleteMessageButton;
