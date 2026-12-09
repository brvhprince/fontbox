"use client";

import * as P from "@radix-ui/react-popover";

import { cn } from "@/lib/utils";

export const Popover = P.Root;
export const PopoverTrigger = P.Trigger;
export const PopoverAnchor = P.Anchor;

export function PopoverContent({ className, align = "start", ...props }: P.PopoverContentProps) {
  return (
    <P.Portal>
      <P.Content
        align={align}
        sideOffset={8}
        className={cn(
          "z-50 w-72 rounded-2xl border border-line bg-card p-3 shadow-pop outline-none animate-[pop-in_160ms_var(--ease-out-soft)]",
          className
        )}
        {...props}
      />
    </P.Portal>
  );
}
