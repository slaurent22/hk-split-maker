/*
  What is called "splits" in this app refers to the segments of a split file.
  Since the name "splits" is taken, we'll call the complete configuration "category".
  Not entirely true in terms of LiveSplit naming, but close enough.
*/
import HKCategoryDirectory from "../asset/hollowknight/categories/category-directory.json";
import SSCategoryDirectory from "../asset/silksong/categories/category-directory.json";
import type { Game } from "../lib/game-param";

export interface CategoryDefinition {
  data?: {
    routeNotesURL?: string;
    searchTerms?: Array<string>;
  };
  displayName: string;
  fileName: string;
}

interface CatContent {
  categoryName: string;
  endTriggeringAutosplit: boolean;
  gameName: string;
  ordered?: boolean;
  splitIds: Array<string>;
  variables: Record<string, string>;
}

export type CategoryDirectory = Record<string, Array<CategoryDefinition>>;

const categoryDirectories: Record<Game, CategoryDirectory> = {
  hollowknight: HKCategoryDirectory,
  silksong: SSCategoryDirectory,
};

export function getCategoryDirectory(game: Game): CategoryDirectory {
  return categoryDirectories[game];
}

const categoryModules = import.meta.glob<CatContent>(
  [
    "../asset/*/categories/*.json",
    "!../asset/*/categories/category-directory.json",
  ],
  { import: "default" },
);

export async function getCategoryConfigJSON(
  fileName: string,
  game: Game,
): Promise<string> {
  const load = categoryModules[`../asset/${game}/categories/${fileName}.json`];
  if (!load) {
    throw new Error(`Unknown category "${fileName}" for game "${game}"`);
  }
  return JSON.stringify(await load(), null, 4);
}
