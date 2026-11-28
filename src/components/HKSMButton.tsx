import classNames from "classnames";
import type { ReactNode, Ref } from "react";
import "./HKSMButton.css";

interface Props {
  children: ReactNode;
  className?: string;
  disabled?: boolean;
  id: string;
  onClick: () => void;
  ref?: Ref<HTMLButtonElement>;
}

function HKSMButton({
  id,
  onClick,
  disabled,
  className,
  children,
  ref,
}: Props): ReactNode {
  return (
    <button
      className={classNames("hksm-button", className)}
      disabled={disabled ?? false}
      id={id}
      onClick={onClick}
      ref={ref}
      type="button"
    >
      {children}
    </button>
  );
}

export default HKSMButton;
