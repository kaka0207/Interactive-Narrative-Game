import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { variant?: "default" | "outline" | "ghost" | "danger" | "subtle"; size?: "default" | "sm" | "lg" | "icon"; }

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", type = "button", ...props }, ref) => (
    <button ref={ref} type={type} className={cn(
      "inline-flex items-center justify-center gap-2 rounded-none border font-medium transition duration-200 disabled:pointer-events-none disabled:opacity-45",
      variant === "default" && "border-[#5d201f] bg-[#a8463c] text-[#f7efe1] shadow-[2px_2px_0_rgba(0,0,0,.32)] hover:bg-[#7e2f2b]",
      variant === "outline" && "border-[var(--line-strong)] bg-transparent text-[var(--ink-soft)] hover:border-[var(--red-soft)] hover:bg-[rgba(125,91,65,.18)]",
      variant === "ghost" && "border-transparent bg-transparent text-[var(--ink-muted)] hover:border-[var(--line-strong)] hover:bg-[rgba(125,91,65,.18)] hover:text-[var(--ink)]",
      variant === "danger" && "border-[#5d201f] bg-[#5c211f] text-[#f7efe1] hover:bg-[#451817]",
      variant === "subtle" && "border-transparent border-b-[var(--red)] bg-transparent text-[var(--ink-muted)] hover:border-[var(--red-soft)] hover:text-[var(--red-soft)]",
      size === "default" && "min-h-10 px-4 py-2 text-sm",
      size === "sm" && "min-h-8 px-3 py-1.5 text-xs",
      size === "lg" && "min-h-12 px-5 py-3 text-sm",
      size === "icon" && "h-9 w-9 p-0",
      className,
    )} {...props} />
  ),
);

Button.displayName = "Button";
