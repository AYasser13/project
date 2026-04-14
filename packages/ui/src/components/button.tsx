
import type { ButtonHTMLAttributes } from "react";
import { cva } from "class-variance-authority";

import { cn } from "..";


const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-copper text-white hover:bg-copper-hover active:bg-copper-hover",
        secondary:
          "border-2 border-navy bg-transparent text-navy hover:bg-navy hover:text-secondary-foreground",
        ghost:
          "bg-transparent text-foreground hover:bg-muted active:bg-sand",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        link: "text-copper underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-9 rounded-md px-4 text-sm",
        md: "h-11 rounded-lg px-6 text-sm",
        lg: "h-12 rounded-lg px-8 text-base",
        icon: "h-10 w-10 rounded-lg",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "destructive" | "link";
  size?: "sm" | "md" | "lg" | "icon";
};

export function Button({
  className,
  variant,
  size,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
