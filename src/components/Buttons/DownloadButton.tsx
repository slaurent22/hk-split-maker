import type { ReactNode, Ref } from "react";
import ArrowButton from "./ArrowButton";
import "./DownloadButton.css";

interface Props {
  disabled?: boolean;
  id: string;
  onClick: () => void;
  ref?: Ref<HTMLButtonElement>;
  text: string;
}

export default function DownloadButton({
  disabled,
  id,
  onClick,
  ref,
  text,
}: Props): ReactNode {
  return (
    <ArrowButton
      className="download-button"
      disabled={disabled}
      id={id}
      onClick={onClick}
      ref={ref}
      text={text}
    />
  );
}
