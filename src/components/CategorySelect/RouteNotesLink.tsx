import type { ReactNode } from "react";
import ExternalLink from "../ExternalLink.tsx";

interface Props {
  isSelected: boolean;
  url: string;
}

export default function RouteNotesLink({ url, isSelected }: Props): ReactNode {
  const color = isSelected ? "hsl(0, 0%, 20%)" : "hsl(0, 0%, 80%)";
  return (
    <ExternalLink
      href={url}
      style={{
        color,
        float: "right",
      }}
    >
      Route Notes
    </ExternalLink>
  );
}
