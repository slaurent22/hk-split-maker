import type { ReactNode } from "react";
import { LuGripVertical } from "react-icons/lu";
import Tooltip from "../Tooltip.tsx";

export default function MoveAnchor(): ReactNode {
  return (
    <Tooltip content="Click and drag to reorder split">
      <LuGripVertical
        aria-label="Click and drag to reorder split"
        className="drag-handle shrink-0 touch-none pointer-coarse:-m-2 pointer-coarse:box-content pointer-coarse:p-2"
        size="1em"
      />
    </Tooltip>
  );
}
