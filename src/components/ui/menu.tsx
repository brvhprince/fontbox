"use client";

import * as M from "@radix-ui/react-dropdown-menu";

import { cn } from "@/lib/utils";

export const Menu = M.Root;
export const MenuTrigger = M.Trigger;

export function MenuContent({ className, align = "end", ...props }: M.DropdownMenuContentProps) {
  return (
    <M.Portal>
      <M.Content
        align={align}
        sideOffset={6}
        className={cn(
          "z-50 min-w-48 origin-(--radix-dropdown-menu-content-transform-origin) rounded-2xl border border-line bg-card p-1.5 shadow-pop",
          "animate-[pop-in_160ms_var(--ease-out-soft)]",
          className
        )}
        {...props}
      />
    </M.Portal>
  );
}

export function MenuItem({ className, danger, ...props }: M.DropdownMenuItemProps & { danger?: boolean }) {
  return (
    <M.Item
      className={cn(
        "flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink-soft outline-none select-none [&_svg]:size-4 [&_svg]:text-muted",
        "data-highlighted:bg-hover data-highlighted:text-ink data-disabled:opacity-50",
        danger && "text-[#b23b3b] data-highlighted:text-[#b23b3b] dark:text-[#f08a8a] [&_svg]:text-current",
        className
      )}
      {...props}
    />
  );
}

export const MenuSeparator = () => <M.Separator className="mx-2 my-1 h-px bg-line" />;
export const MenuLabel = ({ children }: { children: React.ReactNode }) => (
  <M.Label className="px-3 pt-2 pb-1 text-[11px] font-semibold tracking-wider text-muted uppercase">{children}</M.Label>
);
export const MenuSub = M.Sub;
export function MenuSubTrigger({ className, ...props }: M.DropdownMenuSubTriggerProps) {
  return (
    <M.SubTrigger
      className={cn(
        "flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink-soft outline-none select-none data-highlighted:bg-hover data-[state=open]:bg-hover [&_svg]:size-4 [&_svg]:text-muted",
        className
      )}
      {...props}
    />
  );
}
export function MenuSubContent({ className, ...props }: M.DropdownMenuSubContentProps) {
  return (
    <M.Portal>
      <M.SubContent
        sideOffset={6}
        className={cn("z-50 max-h-80 min-w-48 overflow-y-auto rounded-2xl border border-line bg-card p-1.5 shadow-pop scrollbar-thin", className)}
        {...props}
      />
    </M.Portal>
  );
}
