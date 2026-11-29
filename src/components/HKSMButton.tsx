import classNames from "classnames";
import type { ReactNode, Ref } from "react";
import "./HKSMButton.css";

export const CSS_CLASS = {
  DOWNLOAD_BUTTON: "download-button",
  HKSM_BUTTON: "hksm-button",
};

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
      className={classNames(CSS_CLASS.HKSM_BUTTON, className)}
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
