import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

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
        "flex flex-col items-baseline",
        "desktop:flex-row desktop:gap-4",
      )}
    >
      <span className="desktop:text-lg font-serif text-white">{name}</span>
      {group && group !== "Other" ? (
        <span className="small-caps text-secondary text-sm font-bold">
          {group}
        </span>
      ) : null}
    </span>
  );
}
