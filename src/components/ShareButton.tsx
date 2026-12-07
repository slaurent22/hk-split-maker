import type { ReactNode } from "react";
import { TiArrowForwardOutline } from "react-icons/ti";
import ButtonText from "./ButtonText";
import HKSMButton from "./HKSMButton";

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
    <HKSMButton disabled={disabled} id={id} onClick={onClick}>
      <ButtonText>Share</ButtonText>
      <TiArrowForwardOutline aria-hidden={true} size="1.5em" />
    </HKSMButton>
  );
}
