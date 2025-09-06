import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md font-medium text-sm transition disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-black bg-black text-white shadow-sm hover:bg-black/90",
  {
    defaultVariants: {
      size: "md"
    },
    variants: {
      fullWidth: { true: "w-full" },
      size: {
        lg: "h-12 px-5 text-base",
        md: "h-10 px-4 text-sm",
        sm: "h-8 px-3 text-sm"
      }
    }
  }
);

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & { className?: string };

export const Button = ({
  size,
  fullWidth,
  className,
  type = "button",
  ...props
}: ButtonProps) => {
  return (
    <button
      className={cn(buttonVariants({ fullWidth, size }), className)}
      type={type}
      {...props}
    />
  );
};
