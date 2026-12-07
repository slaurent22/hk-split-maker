import classNames from "classnames";
import type { ReactNode, Ref } from "react";
import arrow from "../../asset/image/arrow.png";
import ButtonText from "./ButtonText";
import HKSMButton from "./HKSMButton";
import "./ArrowButton.css";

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
      className={classNames("arrow-button", className)}
      disabled={disabled}
      id={id}
      onClick={onClick}
      ref={ref}
    >
      {/* Base image points left, so first arrow points left. */}
      <img alt="" aria-hidden={true} className="arrow" src={arrow} />
      <ButtonText>{text}</ButtonText>
      <img
        alt=""
        aria-hidden={true}
        className="arrow arrow-right"
        src={arrow}
      />
    </HKSMButton>
  );
}
