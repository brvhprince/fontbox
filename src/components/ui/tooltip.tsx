"use client";

import * as T from "@radix-ui/react-tooltip";

export const TooltipProvider = T.Provider;

export function Tooltip({
  content,
  children,
  side = "top"
}: {
  content: React.ReactNode;
  children: React.ReactNode;
  side?: T.TooltipContentProps["side"];
}) {
  return (
    <T.Root>
      <T.Trigger asChild>{children}</T.Trigger>
      <T.Portal>
        <T.Content
          side={side}
          sideOffset={6}
          className="z-[60] rounded-xl bg-ink px-2.5 py-1.5 text-xs font-medium text-paper shadow-pop animate-[pop-in_140ms_var(--ease-out-soft)]"
        >
          {content}
        </T.Content>
      </T.Portal>
    </T.Root>
  );
}
