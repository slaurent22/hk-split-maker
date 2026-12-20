import { getCategoryConfigJSON } from "../../../lib/categories";
import type { Game } from "../../../lib/game-param";
import tryParseConfig from "./tryParseConfig";

export default function getInitialConfigJSON(
  game: Game,
  searchParams: URLSearchParams,
): Promise<string> {
  const config = searchParams.get("config") ?? undefined;
  const parsedConfig = config ? tryParseConfig(atob(config)) : null;
  if (parsedConfig) {
    return Promise.resolve(JSON.stringify(parsedConfig, null, 4));
  }

  return getCategoryConfigJSON(
    game === "hollowknight" ? "any" : "any-bells",
    game,
  );
}
