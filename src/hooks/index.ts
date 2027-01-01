import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import type { Game } from "../lib/game-param.ts";
import { DEFAULT_GAME, parseGameParam } from "../lib/game-param.ts";
import type { SplitsFunctions } from "../lib/splits.ts";
import { splitsFunctions } from "../lib/splits.ts";

export function useCurrentGame(): Game {
  const [searchParams] = useSearchParams();
  return parseGameParam(searchParams.get("game")) ?? DEFAULT_GAME;
}

export function useSplitsFunctions(): SplitsFunctions {
  const game = useCurrentGame();
  return useMemo(() => splitsFunctions(game), [game]);
}
