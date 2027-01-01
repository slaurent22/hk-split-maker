import type { ReactNode } from "react";
import { cn } from "../../lib/cn.ts";

interface SplitLabelProps {
  group?: string;
  name: string;
}

export default function SplitLabel({
  name,
  group,
}: SplitLabelProps): ReactNode {
  return (
    <span
      className={cn(
        "flex flex-col items-baseline max-lg:min-w-0",
        "lg:flex-row lg:gap-4",
      )}
    >
      <span className="font-serif text-white max-lg:line-clamp-2 lg:text-lg">
        {name}
      </span>
      {group && group !== "Other" ? (
        <span className="small-caps text-secondary text-sm font-bold">
          {group}
        </span>
      ) : null}
    </span>
  );
}
