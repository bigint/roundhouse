import type { AuthorFieldsFragment } from "@/graphql/generated/graphql";

type AvatarProps = {
  author: AuthorFieldsFragment | null | undefined;
};

export const Avatar = ({ author }: AvatarProps) => (
  <img
    alt={author?.username ?? ""}
    className="h-7 w-7 rounded-full bg-gray-200"
    referrerPolicy="no-referrer"
    src={author?.avatarUrl ?? undefined}
  />
);
