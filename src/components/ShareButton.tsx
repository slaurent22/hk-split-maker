import type { ReactNode } from "react";
import { TiArrowForwardOutline } from "react-icons/ti";
import HKSMButton from "./HKSMButton";
import "./HKSMButton.css";

interface Props {
  disabled?: boolean;
  id: string;
  onClick: () => void;
}

export default function ShareButton({
  id,
  onClick,
  disabled,
}: Props): ReactNode {
  return (
    <HKSMButton disabled={disabled ?? false} id={id} onClick={onClick}>
      <span className="button-text">Share</span>
      <TiArrowForwardOutline aria-hidden={true} size="1.5em" />
    </HKSMButton>
  );
}
