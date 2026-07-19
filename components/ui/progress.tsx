import { cn } from "@/lib/utils";

export function Progress({ value, className, indicatorClassName }: { value: number; className?: string; indicatorClassName?: string }) {
  const safeValue = Math.max(0, Math.min(100, value));
  return <div className={cn("h-2 w-full overflow-hidden border border-[var(--line-strong)] bg-[rgba(191,168,136,.16)]", className)} role="progressbar" aria-valuenow={safeValue} aria-valuemin={0} aria-valuemax={100}><div className={cn("h-full transition-all duration-500", indicatorClassName)} style={{ width: `${safeValue}%` }} /></div>;
}
