import { cva, type VariantProps } from "class-variance-authority";
import type { FC } from "react";
import type { AuthorFieldsFragment } from "@/graphql/generated/graphql";
import { cn } from "@/utils";

const avatarStyles = cva("rounded-full bg-gray-200 object-cover", {
  defaultVariants: {
    size: "md"
  },
  variants: {
    size: {
      md: "size-7",
      sm: "size-4"
    }
  }
});

type AvatarProps = {
  author: AuthorFieldsFragment | null | undefined;
} & VariantProps<typeof avatarStyles>;

export const Avatar: FC<AvatarProps> = ({ author, size }) => (
  <img
    alt={author?.username ?? ""}
    className={cn(avatarStyles({ size }))}
    referrerPolicy="no-referrer"
    src={author?.avatarUrl ?? undefined}
  />
);
