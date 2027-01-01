import { getCategoryConfigJSON } from "../../../lib/categories.ts";
import type { Game } from "../../../lib/game-param.ts";
import { stringifyConfig } from "./stringifyConfig.ts";
import tryParseConfig from "./tryParseConfig.ts";

export default function getInitialConfigJSON(
  game: Game,
  searchParams: URLSearchParams,
): Promise<string> {
  const config = searchParams.get("config") ?? undefined;
  const parsedConfig = config ? tryParseConfig(atob(config)) : null;
  if (parsedConfig) {
    return Promise.resolve(stringifyConfig(parsedConfig));
  }

  return getCategoryConfigJSON(
    game === "hollowknight" ? "any" : "any-bells",
    game,
  );
}
