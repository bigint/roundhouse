import { ChevronDownIcon, ChevronUpIcon } from "@heroicons/react/24/solid";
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
        "inline-flex h-8 items-center gap-1 rounded-md border border-gray-300 bg-white px-2 text-gray-900 text-xs hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-100",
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
        align="start"
        avoidCollisions={false}
        className={cn(
          "z-50 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-md border border-gray-200 bg-white shadow-sm ring-1 ring-black/5",
          contentClassName
        )}
        position="popper"
        side="bottom"
        sideOffset={6}
      >
        <Select.ScrollUpButton className="flex h-6 items-center justify-center text-gray-500">
          <ChevronUpIcon className="size-3" />
        </Select.ScrollUpButton>
        <Select.Viewport className="max-h-60 p-1">
          {items.map((opt) => (
            <Select.Item
              className={cn(
                "cursor-pointer rounded-sm px-2 py-1.5 text-gray-900 text-xs outline-none",
                "data-[highlighted]:bg-gray-100 data-[state=checked]:font-bold",
                itemClassName
              )}
              key={String(opt.value)}
              value={opt.value}
            >
              <Select.ItemText>{opt.label}</Select.ItemText>
            </Select.Item>
          ))}
        </Select.Viewport>
        <Select.ScrollDownButton className="flex h-6 items-center justify-center text-gray-500">
          <ChevronDownIcon className="size-3" />
        </Select.ScrollDownButton>
      </Select.Content>
    </Select.Portal>
  </Select.Root>
);

export default GenericSelect;
