import type { ReactNode } from "react";

interface Props {
  isSelected: boolean;
  url: string;
}

export default function RouteNotesLink({ url, isSelected }: Props): ReactNode {
  const color = isSelected ? "hsl(0, 0%, 20%)" : "hsl(0, 0%, 80%)";
  return (
    <a
      href={url}
      rel="noopener noreferrer"
      style={{
        color,
        float: "right",
      }}
      target="_blank"
    >
      Route Notes
    </a>
  );
}
