export const DEFAULT_GAME: Game = "hollowknight";
export const VALID_GAMES = ["hollowknight", "silksong"] as const;

export type Game = (typeof VALID_GAMES)[number];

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
): { newHash: string; newParams: URLSearchParams; shouldNavigate: boolean } {
  const newParams = new URLSearchParams(searchParams);
  let shouldNavigate = false;
  const gameParam = parseGameParam(searchParams.get("game"));
  if (!gameParam) {
    newParams.set("game", DEFAULT_GAME);
    shouldNavigate = true;
  }
  let newHash = hash;
  if (!searchParams.has("builtin") && hash && hash.length > 1) {
    // legacy #category links should redirect to the ?builtin=category
    newParams.set("builtin", hash.slice(1));
    newHash = "";
    shouldNavigate = true;
  }
  return {
    newHash,
    newParams,
    shouldNavigate,
  };
}
