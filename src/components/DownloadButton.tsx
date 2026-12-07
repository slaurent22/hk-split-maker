import type { ReactNode } from "react";
import ArrowButton from "./ArrowButton";
import "./DownloadButton.css";

interface Props {
  disabled?: boolean;
  id: string;
  onClick: () => void;
  text: string;
}

export default function DownloadButton({
  disabled,
  id,
  onClick,
  text,
}: Props): ReactNode {
  return (
    <ArrowButton
      className="download-button"
      disabled={disabled}
      id={id}
      onClick={onClick}
      text={text}
    />
  );
}
