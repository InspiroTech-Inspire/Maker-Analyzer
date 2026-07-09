import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium", {
  variants: {
    variant: {
      default: "border-transparent bg-secondary text-secondary-foreground",
      strong_buy: "border-transparent bg-bullish/20 text-bullish",
      buy: "border-transparent bg-bullish/10 text-bullish",
      neutral: "border-transparent bg-muted text-muted-foreground",
      sell: "border-transparent bg-bearish/10 text-bearish",
      strong_sell: "border-transparent bg-bearish/20 text-bearish",
      outline: "text-foreground border-border",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant, className }))} {...props} />;
}
