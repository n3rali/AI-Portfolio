import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const fieldClass =
  "w-full rounded-[10px] border border-border bg-surface px-3 py-2 text-sm text-text placeholder:text-muted/60 transition-colors focus:border-accent focus:outline-none focus-visible:ring-1 focus-visible:ring-accent";

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input ref={ref} className={cn(fieldClass, "h-10", className)} {...props} />
));
Input.displayName = "Input";
