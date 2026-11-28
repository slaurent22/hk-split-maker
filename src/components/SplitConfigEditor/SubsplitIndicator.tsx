import type { ReactNode } from "react";
import { TiChevronRight } from "react-icons/ti";
import Tooltip from "../Tooltip";

export default function SubsplitIndicator(): ReactNode {
  return (
    <Tooltip content="This is a subsplit">
      <TiChevronRight size="1.5em" />
    </Tooltip>
  );
}
