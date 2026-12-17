import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { ModalState } from "../components/Modal";
import type { Game } from "../lib/game-param";
import { DEFAULT_GAME, parseGameParam } from "../lib/game-param";
import type { SplitsFunctions } from "../lib/splits";
import { splitsFunctions } from "../lib/splits";

export function useCurrentGame(): Game {
  const [searchParams] = useSearchParams();
  return parseGameParam(searchParams.get("game")) ?? DEFAULT_GAME;
}

export function useSplitsFunctions(): SplitsFunctions {
  const game = useCurrentGame();
  return useMemo(() => splitsFunctions(game), [game]);
}

export type ConfirmOptions = Omit<
  Extract<ModalState, { kind: "confirm" }>,
  "kind"
>;

export interface ModalAPI {
  closeModal: () => void;
  modal: ModalState | null;
  showConfirm: (options: ConfirmOptions) => void;
  showError: (title: string, message: string) => void;
  showInfo: (title: string, message: ReactNode) => void;
}

export function useModal(): ModalAPI {
  const [modal, setModal] = useState<ModalState | null>(null);

  const closeModal = (): void => setModal(null);

  const showError = (title: string, message: string): void =>
    setModal({ kind: "alert", message, title, variant: "error" });

  const showInfo = (title: string, message: ReactNode): void =>
    setModal({ kind: "alert", message, title, variant: "info" });

  const showConfirm = (options: ConfirmOptions): void =>
    setModal({ kind: "confirm", ...options });

  return { closeModal, modal, showConfirm, showError, showInfo };
}
