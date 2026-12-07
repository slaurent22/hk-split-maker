import classNames from "classnames";
import type { ReactNode } from "react";
import arrow from "../asset/image/arrow.png";
import HKSMButton from "./HKSMButton";
import "./ArrowButton.css";
import "./HKSMButton.css";

interface Props {
  className?: string;
  disabled?: boolean;
  id: string;
  onClick: () => void;
  text: string;
}

export default function ArrowButton({
  className,
  disabled,
  id,
  onClick,
  text,
}: Props): ReactNode {
  return (
    <HKSMButton
      className={classNames("arrow-button", className)}
      disabled={disabled ?? false}
      id={id}
      onClick={onClick}
    >
      <img alt="" aria-hidden={true} className="arrow" src={arrow} />
      <span className="button-text">{text}</span>
      <img
        alt=""
        aria-hidden={true}
        className="arrow arrow-right"
        src={arrow}
      />
    </HKSMButton>
  );
}
