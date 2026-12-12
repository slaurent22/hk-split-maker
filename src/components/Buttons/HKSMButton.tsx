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

export default function HKSMButton({
  id,
  onClick,
  disabled,
  className,
  children,
  ref,
}: Props): ReactNode {
  return (
    <button
      className={classNames(
        "hksm-button small-caps hover:bg-white/20 focus-visible:bg-white/20",
        className,
      )}
      disabled={disabled}
      id={id}
      onClick={onClick}
      ref={ref}
      type="button"
    >
      {children}
    </button>
  );
}
