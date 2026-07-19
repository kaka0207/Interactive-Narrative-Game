import * as React from "react";
import { cn } from "@/lib/utils";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => <textarea ref={ref} className={cn("min-h-20 w-full resize-none border border-[var(--line-strong)] bg-[rgba(255,255,255,.04)] px-3 py-2 text-sm leading-6 text-[var(--ink)] placeholder:text-[var(--ink-faint)]", className)} {...props} />,
);

Textarea.displayName = "Textarea";
