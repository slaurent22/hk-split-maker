import type { Dispatch, SetStateAction } from "react";
import type { SetURLSearchParams } from "react-router-dom";
import type { Game } from "../../../lib/game-param.ts";

interface OnUserEditOptions {
  game: Game;
  setConfigInput: Dispatch<SetStateAction<string>>;
  setSearchParams: SetURLSearchParams;
  setShareButtonDisabled: Dispatch<SetStateAction<boolean>>;
}
export default function onUserEditGenerator({
  game,
  setConfigInput,
  setSearchParams,
  setShareButtonDisabled,
}: OnUserEditOptions) {
  return (value: string | undefined): void => {
    setConfigInput(value ?? "");
    setShareButtonDisabled(false);
    setSearchParams({ game }, { replace: true });
  };
}
