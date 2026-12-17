import type { ReactNode, Ref } from "react";
import { LuShare2 } from "react-icons/lu";
import ButtonText from "./ButtonText";
import HKSMButton from "./HKSMButton";

interface Props {
  disabled?: boolean;
  id: string;
  onClick: () => void;
  ref?: Ref<HTMLButtonElement>;
}

export default function ShareButton({
  id,
  onClick,
  disabled,
  ref,
}: Props): ReactNode {
  return (
    <HKSMButton disabled={disabled} id={id} onClick={onClick} ref={ref}>
      <ButtonText>Share</ButtonText>
      <LuShare2 aria-hidden={true} size="1.5em" />
    </HKSMButton>
  );
}
