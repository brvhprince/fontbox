import { cn } from "@/lib/utils";
import { swatchVars } from "@/lib/palette";

export function Kbd({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-line-strong bg-card px-1.5 font-sans text-[11px] font-medium text-muted shadow-[0_1px_0_var(--line-strong)]",
        className
      )}
    >
      {children}
    </kbd>
  );
}

export function SwatchDot({ color, className }: { color: string; className?: string }) {
  return <span style={swatchVars(color)} className={cn("inline-block size-2.5 shrink-0 rounded-full bg-sw", className)} />;
}

export function Chip({
  color,
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { color?: string }) {
  return (
    <span
      style={color ? swatchVars(color) : undefined}
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap",
        color ? "bg-sw-soft text-[color-mix(in_oklab,var(--sw)_75%,var(--ink))]" : "bg-sunken text-ink-soft",
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export function SectionTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return <h2 className={cn("text-[11px] font-semibold tracking-[0.12em] text-muted uppercase", className)}>{children}</h2>;
}
