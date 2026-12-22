import type { ReactNode } from "react";
import { LuGripVertical } from "react-icons/lu";
import Tooltip from "../Tooltip";

export default function MoveAnchor(): ReactNode {
  return (
    <Tooltip content="Click and drag to reorder split">
      <LuGripVertical
        aria-label="Click and drag to reorder split"
        className="shrink-0"
        size="1em"
      />
    </Tooltip>
  );
}
