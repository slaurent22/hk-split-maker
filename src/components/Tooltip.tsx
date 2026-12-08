import type { ReactElement, ReactNode } from "react";
import { cloneElement, useId } from "react";
import { Tooltip as ReactTooltip } from "react-tooltip";

interface Props {
  // biome-ignore lint/style/noRestrictedTypes: needs to be a proper element to clone and attach props
  children: ReactElement;
  content: string;
}

export default function Tooltip({ children, content }: Props): ReactNode {
  const id = useId();
  const childWithProps = cloneElement(children, {
    "data-tooltip-content": content,
    "data-tooltip-id": id,
  });

  return (
    <>
      {childWithProps}
      <ReactTooltip id={id} positionStrategy="fixed" />
    </>
  );
}
