import type { ReactElement, ReactNode } from "react";
import { cloneElement } from "react";
import { Tooltip as ReactTooltip } from "react-tooltip";

const TOOLTIP_ID = "hksm-tooltip";

export function TooltipHost(): ReactNode {
  return (
    <ReactTooltip
      id={TOOLTIP_ID}
      positionStrategy="fixed"
      style={{ zIndex: 10 }}
    />
  );
}

interface TooltipAttributes {
  "data-tooltip-content"?: string;
  "data-tooltip-id"?: string;
}

interface Props {
  // biome-ignore lint/style/noRestrictedTypes: needs to be a proper element to clone and attach props
  children: ReactElement<TooltipAttributes>;
  content: string;
}

export default function Tooltip({ children, content }: Props): ReactNode {
  return cloneElement(children, {
    "data-tooltip-content": content,
    "data-tooltip-id": TOOLTIP_ID,
  });
}
