import type { MouseEvent, ReactNode, SyntheticEvent } from "react";
import { useCallback, useEffect, useId, useRef } from "react";
import corner from "../asset/image/corner.svg";
import modalBottom from "../asset/image/modal-bottom.png";
import modalTop from "../asset/image/modal-top.png";
import { cn } from "../lib/cn.ts";
import Button from "./Buttons/Button.tsx";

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

const CORNERS = [
  "-top-4 -left-4",
  "-top-4 -right-4 -scale-x-100",
  "-bottom-4 -left-4 -scale-y-100",
  "-bottom-4 -right-4 rotate-180",
];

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
        "border-t-primary-light m-auto overflow-visible rounded-xl bg-black/70 text-white shadow-xl backdrop:bg-black/10 backdrop:backdrop-blur-lg open:flex open:flex-col",
        isError && "border-t-red-400",
        modal.size === "large"
          ? "w-[calc(100%-2rem)] max-w-180"
          : "w-[calc(100%-2rem)] max-w-115",
      )}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      ref={dialogRef}
      role={role}
    >
      {CORNERS.map((position) => (
        <img
          alt=""
          className={cn("pointer-events-none absolute w-30", position)}
          key={position}
          src={corner}
        />
      ))}
      <img
        alt=""
        className={cn(
          "pointer-events-none absolute top-0 left-1/2 w-64 -translate-1/2",
          modal.size !== "large" && "hidden",
        )}
        src={modalTop}
      />
      <img
        alt=""
        className={cn(
          "pointer-events-none absolute bottom-0 left-1/2 w-40 -translate-x-1/2 translate-y-1/2",
          modal.size !== "large" && "hidden",
        )}
        src={modalBottom}
      />
      <div className="flex min-h-0 flex-col gap-6 overflow-y-auto p-12">
        <h2 className="modal-title" id={titleId}>
          {modal.title}
        </h2>
        <div className="modal-message" id={messageId}>
          {modal.message}
        </div>
        <div className="flex flex-wrap justify-center gap-6">
          {modal.kind === "confirm" ? (
            <>
              <Button
                id="modal-cancel-button"
                onClick={dismiss}
                ref={primaryButtonRef}
                type="secondary"
              >
                {modal.cancelLabel ?? "Cancel"}
              </Button>
              <Button id="modal-confirm-button" onClick={modal.onConfirm}>
                {modal.confirmLabel}
              </Button>
            </>
          ) : (
            <Button
              id="modal-ok-button"
              onClick={onClose}
              ref={primaryButtonRef}
            >
              OK
            </Button>
          )}
        </div>
      </div>
    </dialog>
  );
}
