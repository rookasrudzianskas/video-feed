import * as React from "react";

import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      className={cn(
        "flex h-12 w-full rounded-[20px] border border-white/80 bg-white/80 px-4 py-3 text-sm font-medium text-foreground shadow-[0_12px_30px_rgba(20,35,41,0.06)] outline-none transition placeholder:text-muted-foreground focus:border-primary focus:bg-white",
        className,
      )}
      ref={ref}
      {...props}
    />
  ),
);
Input.displayName = "Input";
