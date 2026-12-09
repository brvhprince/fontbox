import { forwardRef } from "react";

import { cn } from "@/lib/utils";

export const fieldClass =
  "w-full rounded-2xl border border-line bg-card px-4 text-[15px] text-ink placeholder:text-muted/80 shadow-[inset_0_1px_2px_hsl(var(--shadow-color)/0.04)] transition-[border-color,box-shadow] duration-200 outline-none focus:border-accent/60 focus:ring-4 focus:ring-accent/12";

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Input(
  { className, ...props },
  ref
) {
  return <input ref={ref} className={cn(fieldClass, "h-11", className)} {...props} />;
});

export const Textarea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function Textarea({ className, ...props }, ref) {
    return <textarea ref={ref} className={cn(fieldClass, "min-h-24 resize-y py-3 leading-relaxed", className)} {...props} />;
  }
);

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("mb-1.5 block text-[13px] font-medium text-ink-soft", className)} {...props} />;
}
