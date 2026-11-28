export type Game = "hollowknight" | "silksong";

export const DEFAULT_GAME: Game = "hollowknight";

const VALID_GAMES: ReadonlyArray<Game> = ["hollowknight", "silksong"];

/**
 * Returns the game named by a `game` search param, or null if it is missing
 * or not a known game.
 */
export function parseGameParam(value: string | null): Game | null {
  return VALID_GAMES.find((game) => game === value) ?? null;
}

export function startupNavigator(
  searchParams: URLSearchParams,
  hash: string,
): { newParams: URLSearchParams; shouldNavigate: boolean } {
  const newParams = new URLSearchParams(searchParams);
  let shouldNavigate = false;
  const gameParam = parseGameParam(searchParams.get("game"));
  if (!gameParam) {
    newParams.set("game", DEFAULT_GAME);
    shouldNavigate = true;
  }
  if (!searchParams.has("builtin") && hash) {
    // legacy #category links should redirect to the ?builtin=category
    newParams.set("builtin", hash.slice(1));
    shouldNavigate = true;
  }
  return {
    newParams,
    shouldNavigate,
  };
}
