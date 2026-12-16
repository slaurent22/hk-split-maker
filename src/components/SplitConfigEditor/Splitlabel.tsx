import type { ReactNode } from "react";

interface SplitLabelProps {
  group?: string;
  name: string;
}

export default function SplitLabel({
  name,
  group,
}: SplitLabelProps): ReactNode {
  return (
    <span className="flex items-baseline gap-4">
      <span className="font-serif text-lg text-white">{name}</span>
      {group && group !== "Other" ? (
        <span className="small-caps text-secondary text-sm font-bold">
          {group}
        </span>
      ) : null}
    </span>
  );
}
