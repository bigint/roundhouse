import { cva, type VariantProps } from "class-variance-authority";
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
  className?: string;
} & VariantProps<typeof avatarStyles>;

export const Avatar = ({ author, size, className }: AvatarProps) => (
  <img
    alt={author?.username ?? ""}
    className={cn(avatarStyles({ size }), className)}
    referrerPolicy="no-referrer"
    src={author?.avatarUrl ?? undefined}
  />
);
