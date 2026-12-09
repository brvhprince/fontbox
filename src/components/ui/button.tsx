import { forwardRef } from "react";

import { cn } from "@/lib/utils";

const variants = {
  primary:
    "bg-accent text-accent-ink shadow-[0_1px_0_rgb(255_255_255/0.25)_inset,0_6px_16px_-6px_color-mix(in_oklab,var(--accent)_70%,transparent)] hover:bg-accent-strong",
  soft: "bg-accent-soft text-accent-strong hover:bg-[color-mix(in_oklab,var(--accent)_22%,var(--card))]",
  outline: "border border-line-strong bg-card text-ink hover:bg-hover",
  ghost: "text-ink-soft hover:bg-hover hover:text-ink",
  danger: "bg-[color-mix(in_oklab,#d04a4a_14%,var(--card))] text-[#b23b3b] hover:bg-[color-mix(in_oklab,#d04a4a_22%,var(--card))] dark:text-[#f08a8a]"
} as const;

const sizes = {
  sm: "h-8 px-3 text-[13px] gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-[15px] gap-2.5",
  icon: "size-9 justify-center",
  "icon-sm": "size-8 justify-center"
} as const;

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
};

export const buttonClass = (variant: keyof typeof variants = "primary", size: keyof typeof sizes = "md") =>
  cn(
    "inline-flex shrink-0 items-center justify-center rounded-full font-medium whitespace-nowrap select-none",
    "transition-[background-color,color,transform,box-shadow] duration-200 ease-out-soft active:scale-[0.96]",
    "disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
    variants[variant],
    sizes[size]
  );

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = "primary", size = "md", type = "button", ...props },
  ref
) {
  return <button ref={ref} type={type} className={cn(buttonClass(variant, size), className)} {...props} />;
});
