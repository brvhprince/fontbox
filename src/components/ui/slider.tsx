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
  label
}: {
  value: number;
  onValueChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
  className?: string;
  label?: string;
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
      <S.Track className="relative h-1.5 grow overflow-hidden rounded-full bg-line">
        <S.Range className="absolute h-full rounded-full bg-accent" />
      </S.Track>
      <S.Thumb className="block size-4.5 rounded-full border-2 border-accent bg-card shadow-soft transition-transform duration-200 ease-spring group-hover:scale-110 focus-visible:scale-125 focus-visible:outline-none active:scale-125" />
    </S.Root>
  );
}
