import * as React from "react";
import { cn } from "@/lib/utils";

export function Badge({ className, children }: React.HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn("typewriter inline-flex items-center border border-[var(--line-strong)] bg-[rgba(255,255,255,.04)] px-2 py-1 text-[10px] uppercase tracking-[0.13em] text-[var(--ink-muted)]", className)}>{children}</span>;
}
