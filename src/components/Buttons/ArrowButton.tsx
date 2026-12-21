import type { ReactNode, Ref } from "react";
import arrow from "../../asset/image/arrow.png";
import { cn } from "../../lib/cn";
import ButtonText from "./ButtonText";
import HKSMButton from "./HKSMButton";

interface Props {
  className?: string;
  disabled?: boolean;
  id: string;
  onClick: () => void;
  ref?: Ref<HTMLButtonElement>;
  text: string;
}

export default function ArrowButton({
  className,
  disabled,
  id,
  onClick,
  ref,
  text,
}: Props): ReactNode {
  return (
    <HKSMButton
      className={cn("disabled:opacity-30", className)}
      disabled={disabled}
      id={id}
      onClick={onClick}
      ref={ref}
    >
      {/* Base image points left, so first arrow points left. */}
      <img alt="" aria-hidden={true} className="h-6" src={arrow} />
      <ButtonText>{text}</ButtonText>
      <img alt="" aria-hidden={true} className="h-6 rotate-180" src={arrow} />
    </HKSMButton>
  );
}
