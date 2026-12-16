import type { MouseEvent, ReactNode, SyntheticEvent } from "react";
import { useCallback, useEffect, useId, useRef } from "react";
import ButtonText from "./Buttons/ButtonText";
import HKSMButton from "./Buttons/HKSMButton";
import "./Modal.css";
import { cn } from "../lib/cn";

export type ModalState =
  | {
      kind: "alert";
      message: ReactNode;
      title: string;
      variant: "error" | "info";
      size?: "default" | "large";
    }
  | {
      cancelLabel?: string;
      confirmLabel: string;
      kind: "confirm";
      message: ReactNode;
      onCancel?: () => void;
      onConfirm: () => void;
      title: string;
      size?: "default" | "large";
    };

interface Props {
  modal: ModalState | null;
  onClose: () => void;
}

export default function Modal({ modal, onClose }: Props): ReactNode {
  const titleId = useId();
  const messageId = useId();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const primaryButtonRef = useRef<HTMLButtonElement | null>(null);

  const isOpen = modal !== null;
  const onCancel = modal?.kind === "confirm" ? modal.onCancel : undefined;

  const dismiss = useCallback((): void => {
    (onCancel ?? onClose)();
  }, [onCancel, onClose]);

  // Escape fires the native "cancel" event on a modal <dialog>. Prevent the
  // browser from closing it itself so React state stays the source of truth.
  const handleCancel = useCallback(
    (event: SyntheticEvent<HTMLDialogElement>): void => {
      event.preventDefault();
      dismiss();
    },
    [dismiss],
  );

  // The dialog fills its own box, so a click whose target is the <dialog>
  // itself (not its content) can only be a click on the ::backdrop.
  const handleBackdropClick = useCallback(
    (event: MouseEvent<HTMLDialogElement>): void => {
      if (event.target === event.currentTarget) {
        dismiss();
      }
    },
    [dismiss],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!(isOpen && dialog)) {
      return;
    }

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    dialog.showModal();

    return (): void => {
      dialog.close();
      previouslyFocused?.focus();
    };
  }, [isOpen]);

  useEffect(() => {
    if (modal) {
      primaryButtonRef.current?.focus();
    }
  }, [modal]);

  if (!modal) {
    return null;
  }

  const isError = modal.kind === "alert" && modal.variant === "error";
  const role = isError || modal.kind === "confirm" ? "alertdialog" : undefined;

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: keyboard dismissal is handled by the native "cancel" event (Escape); the click handler only covers the backdrop.
    <dialog
      aria-describedby={messageId}
      aria-labelledby={titleId}
      className={cn(
        "modal-dialog bg-primary-dark border-t-primary-light m-auto border border-white text-white shadow-xl backdrop:bg-black/30",
        isError && "border-t-red-400",
        modal.size === "large" ? "modal-size-large" : "modal-size-default",
      )}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      ref={dialogRef}
      role={role}
    >
      <div className="modal-content">
        <h2 className="modal-title" id={titleId}>
          {modal.title}
        </h2>
        <div className="modal-message" id={messageId}>
          {modal.message}
        </div>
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
              <HKSMButton id="modal-confirm-button" onClick={modal.onConfirm}>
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
    </dialog>
  );
}
