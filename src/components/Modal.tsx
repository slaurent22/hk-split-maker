import type { ReactNode } from "react";
import { useEffect, useId, useRef } from "react";
import ButtonText from "./Buttons/ButtonText";
import HKSMButton from "./Buttons/HKSMButton";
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

  const dismiss =
    modal?.kind === "confirm" ? (modal.onCancel ?? onClose) : onClose;

  useEffect(() => {
    if (modal) {
      primaryButtonRef.current?.focus();
    }
  }, [modal]);

  useEffect(() => {
    if (!modal) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        dismiss();
      }
    };

    globalThis.addEventListener("keydown", handleKeyDown);
    return (): void => {
      globalThis.removeEventListener("keydown", handleKeyDown);
    };
  }, [modal, dismiss]);

  if (!modal) {
    return null;
  }

  const isError = modal.kind === "alert" && modal.variant === "error";

  return (
    <div className="modal-overlay">
      <button
        aria-label="Close modal"
        className="modal-backdrop"
        onClick={dismiss}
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
                onClick={dismiss}
                ref={primaryButtonRef}
              >
                <ButtonText>{modal.cancelLabel ?? "Cancel"}</ButtonText>
              </HKSMButton>
              <HKSMButton
                className="modal-confirm-button"
                id="modal-confirm-button"
                onClick={modal.onConfirm}
              >
                <ButtonText>{modal.confirmLabel}</ButtonText>
              </HKSMButton>
            </>
          ) : (
            <HKSMButton
              className="modal-confirm-button"
              id="modal-ok-button"
              onClick={onClose}
              ref={primaryButtonRef}
            >
              <ButtonText>OK</ButtonText>
            </HKSMButton>
          )}
        </div>
      </div>
    </div>
  );
}
