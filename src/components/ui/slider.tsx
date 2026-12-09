"use client";

import * as S from "@radix-ui/react-slider";

import { cn } from "@/lib/utils";

export function Slider({
  value,
  onValueChange,
  min,
  max,
  step = 1,
  className,
  label,
  tone = "accent"
}: {
  value: number;
  onValueChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
  className?: string;
  label?: string;
  /** "current" follows the surrounding text colour (for coloured surfaces) */
  tone?: "accent" | "current";
}) {
  return (
    <S.Root
      className={cn("group relative flex h-6 w-full touch-none items-center select-none", className)}
      value={[value]}
      min={min}
      max={max}
      step={step}
      onValueChange={([v]) => onValueChange(v)}
      aria-label={label}
    >
      <S.Track className={cn("relative h-1.5 grow overflow-hidden rounded-full", tone === "current" ? "bg-current/20" : "bg-line")}>
        <S.Range className={cn("absolute h-full rounded-full", tone === "current" ? "bg-current" : "bg-accent")} />
      </S.Track>
      <S.Thumb
        className={cn(
          "block size-4.5 rounded-full border-2 shadow-soft transition-transform duration-200 ease-spring group-hover:scale-110 focus-visible:scale-125 focus-visible:outline-none active:scale-125",
          tone === "current" ? "border-current bg-current" : "border-accent bg-card"
        )}
      />
    </S.Root>
  );
}
