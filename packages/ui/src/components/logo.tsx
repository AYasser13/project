import type { HTMLAttributes } from "react";

import { cn } from "..";

export type LogoProps = HTMLAttributes<HTMLSpanElement> & {
  size?: "sm" | "md" | "lg";
};

export function Logo({ className, size = "md", ...props }: LogoProps) {
  const sizes = {
    sm: "text-lg",
    md: "text-2xl",
    lg: "text-4xl",
  };

  return (
    <span
      className={cn(
        "font-display font-bold tracking-tight text-navy",
        sizes[size],
        className,
      )}
      {...props}
    >
      Z-Mall
    </span>
  );
}
