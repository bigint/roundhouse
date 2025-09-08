import type { FC } from "react";
import { cn } from "@/utils";

type SpinnerProps = {
  className?: string;
};

export const Spinner: FC<SpinnerProps> = ({ className }) => {
  return (
    <output
      aria-label="Loading"
      className={cn(
        "inline-block animate-spin rounded-full border-gray-300 border-t-gray-600",
        className
      )}
    />
  );
};
