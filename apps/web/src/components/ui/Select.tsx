import { CheckIcon, ChevronDownIcon } from "@heroicons/react/24/solid";
import * as Select from "@radix-ui/react-select";
import type { FC, ReactNode } from "react";
import { cn } from "@/utils";

export type SelectOption = { value: string; label: ReactNode };

type GenericSelectProps = {
  value?: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  items: SelectOption[];
  ariaLabel?: string;
  triggerClassName?: string;
  contentClassName?: string;
  itemClassName?: string;
};

export const GenericSelect: FC<GenericSelectProps> = ({
  value,
  onValueChange,
  placeholder = "Select",
  disabled,
  items,
  ariaLabel,
  triggerClassName,
  contentClassName,
  itemClassName
}) => (
  <Select.Root
    disabled={disabled}
    onValueChange={onValueChange}
    value={value ?? undefined}
  >
    <Select.Trigger
      aria-label={ariaLabel}
      className={cn(
        "inline-flex h-8 items-center gap-1 rounded-md border border-gray-300 bg-white px-2 text-gray-900 text-xs shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-100",
        triggerClassName
      )}
    >
      <Select.Value placeholder={placeholder} />
      <Select.Icon>
        <ChevronDownIcon className="size-3 text-gray-500" />
      </Select.Icon>
    </Select.Trigger>
    <Select.Portal>
      <Select.Content
        className={cn(
          "z-50 overflow-hidden rounded-md border border-gray-200 bg-white shadow-lg",
          contentClassName
        )}
      >
        <Select.Viewport className="p-1">
          {items.map((opt) => (
            <Select.Item
              className={cn(
                "relative flex cursor-default select-none items-center rounded px-2 py-1.5 text-gray-900 text-xs outline-none data-[highlighted]:bg-blue-50 data-[state=checked]:font-medium",
                itemClassName
              )}
              key={String(opt.value)}
              value={opt.value}
            >
              <Select.ItemText>{opt.label}</Select.ItemText>
              <Select.ItemIndicator className="absolute right-2 inline-flex">
                <CheckIcon className="size-3 text-blue-600" />
              </Select.ItemIndicator>
            </Select.Item>
          ))}
        </Select.Viewport>
      </Select.Content>
    </Select.Portal>
  </Select.Root>
);

export default GenericSelect;
