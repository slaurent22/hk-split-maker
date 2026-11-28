import type { ReactNode } from "react";
import { TiArrowMove } from "react-icons/ti";

export default function MoveAnchor(): ReactNode {
  return (
    <span style={{ cursor: "grab" }}>
      <TiArrowMove size="1.5em" />
    </span>
  );
}
