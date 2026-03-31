import * as React from "react";

import { cn } from "@/lib/utils";

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={cn(
        "h-11 rounded-full border border-white/80 bg-white/80 px-4 text-sm font-medium text-foreground outline-none transition focus:border-primary focus:bg-white",
        props.className,
      )}
    />
  );
}
