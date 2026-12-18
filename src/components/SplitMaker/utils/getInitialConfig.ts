import HKCategoryAnyPercent from "../../../asset/hollowknight/categories/any.json";
import SSCategoryAnyPercent from "../../../asset/silksong/categories/any-bells.json";
import type { Game } from "../../../lib/game-param";
import type { Config } from "../../../lib/lss";
import tryParseConfig from "./tryParseConfig";

export default function getInitialConfig(
  game: Game,
  searchParams: URLSearchParams,
): Config {
  const config = searchParams.get("config") ?? undefined;
  const parsedConfig = config ? tryParseConfig(atob(config)) : null;
  if (parsedConfig) {
    return parsedConfig;
  }

  return game === "hollowknight" ? HKCategoryAnyPercent : SSCategoryAnyPercent;
}
