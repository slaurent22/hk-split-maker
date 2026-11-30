import type { ReactNode } from "react";
import { useEffect, useId, useRef } from "react";
import HKSMButton from "./HKSMButton";
import "./HKSMButton.css";
import "./Modal.css";

export type ModalState =
  | {
      kind: "alert";
      message: string;
      title: string;
      variant: "error" | "info";
    }
  | {
      cancelLabel?: string;
      confirmLabel: string;
      kind: "confirm";
      message: string;
      onCancel?: () => void;
      onConfirm: () => void;
      title: string;
    };

interface Props {
  modal: ModalState | null;
  onClose: () => void;
}

export default function Modal({ modal, onClose }: Props): ReactNode {
  const titleId = useId();
  const messageId = useId();
  const primaryButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!modal) {
      return;
    }

    primaryButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    globalThis.addEventListener("keydown", handleKeyDown);
    return (): void => {
      globalThis.removeEventListener("keydown", handleKeyDown);
    };
  }, [modal, onClose]);

  if (!modal) {
    return null;
  }

  const isError = modal.kind === "alert" && modal.variant === "error";

  return (
    <div className="modal-overlay">
      <button
        aria-label="Close modal"
        className="modal-backdrop"
        onClick={onClose}
        tabIndex={-1}
        type="button"
      />
      <div
        aria-describedby={messageId}
        aria-labelledby={titleId}
        aria-modal="true"
        className={
          isError ? "modal-dialog modal-dialog--error" : "modal-dialog"
        }
        role="dialog"
      >
        <h2 className="modal-title" id={titleId}>
          {modal.title}
        </h2>
        <p className="modal-message" id={messageId}>
          {modal.message}
        </p>
        <div className="modal-actions">
          {modal.kind === "confirm" ? (
            <>
              <HKSMButton
                id="modal-cancel-button"
                onClick={modal.onCancel ?? onClose}
                ref={primaryButtonRef}
              >
                <span className="button-text">
                  {modal.cancelLabel ?? "Cancel"}
                </span>
              </HKSMButton>
              <HKSMButton
                className="modal-confirm-button"
                id="modal-confirm-button"
                onClick={modal.onConfirm}
              >
                <span className="button-text">{modal.confirmLabel}</span>
              </HKSMButton>
            </>
          ) : (
            <HKSMButton
              className="modal-confirm-button"
              id="modal-ok-button"
              onClick={onClose}
              ref={primaryButtonRef}
            >
              <span className="button-text">OK</span>
            </HKSMButton>
          )}
        </div>
      </div>
    </div>
  );
}
