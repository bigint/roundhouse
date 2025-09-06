import { cn } from "@/utils";

type SpinnerProps = {
  size?: "sm" | "md" | "lg";
  className?: string;
};

export const Spinner = ({ size = "md", className }: SpinnerProps) => {
  const sizeClasses = {
    lg: "h-8 w-8 border-4",
    md: "h-6 w-6 border-2",
    sm: "h-4 w-4 border-2"
  } as const;

  return (
    <output
      aria-label="Loading"
      className={cn(
        "inline-block animate-spin rounded-full border-gray-300 border-t-gray-600",
        sizeClasses[size],
        className
      )}
    />
  );
};
