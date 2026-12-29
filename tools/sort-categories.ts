/** biome-ignore-all lint/performance/useTopLevelRegex: I'm too lazy */
/** biome-ignore-all lint/style/useNamedCaptureGroup: I'm too lazy */
/** biome-ignore-all lint/style/useUnicodeRegex: I'm too lazy */
/** biome-ignore-all lint/nursery/useRegexpExec: I'm too lazy */

import { readJSON, writeJSON } from "./utils.ts";

interface CategoryDefinition {
  displayName: string;
  fileName: string;
}

type CategoryDirectory = Record<string, Array<CategoryDefinition>>;

const DIRECTORIES = {
  HOLLOWKNIGHT: "./src/asset/hollowknight/categories/category-directory.json",
  SILKSONG: "./src/asset/silksong/categories/category-directory.json",
};

// Builds the text a category is sorted by:
// "colo1", "colo1-waves" -> "Colo 1", "Colo 1 waves", which keeps each colo pair together
// "Pantheon of the Sage (P3)" -> "Pantheon of 3", so Pantheons sort by number
// "Egg (21)" -> "Egg (000021)", so Eggs sort by number
function sortKey({ fileName, displayName }: CategoryDefinition): string {
  const colo = fileName.match(/^colo(\d+)(-waves)?$/);
  if (colo) {
    return `Colo ${colo[1]}${colo[2] ? " waves" : ""}`;
  }
  return displayName
    .replace(/^Pantheon of .*\(P(\d+)\)$/, "Pantheon of $1")
    .replace(
      /^Egg \((\d+)\)$/,
      (_, count) => `Egg (${count.padStart(6, "0")})`,
    );
}

function compareNames(a: string, b: string): number {
  const numberA = a.match(/^\d+/u);
  const numberB = b.match(/^\d+/u);
  if (numberA && numberB) {
    const difference = Number(numberA[0]) - Number(numberB[0]);
    if (difference !== 0) {
      return difference;
    }
  }
  return a.localeCompare(b);
}

function compareCategories(
  a: CategoryDefinition,
  b: CategoryDefinition,
): number {
  const aIsBlank = a.fileName.startsWith("blank");
  const bIsBlank = b.fileName.startsWith("blank");
  if (aIsBlank && bIsBlank) {
    // "blank" comes before "blank-act1start"
    return a.fileName.localeCompare(b.fileName);
  }
  if (aIsBlank || bIsBlank) {
    return aIsBlank ? -1 : 1;
  }
  return compareNames(sortKey(a), sortKey(b));
}

function sortDirectory(directory: CategoryDirectory): void {
  for (const [key, section] of Object.entries(directory)) {
    section.sort(compareCategories);
    directory[key] = section;
  }
}

async function sortDirectoryFile(path: string): Promise<void> {
  const directory = (await readJSON(path)) as CategoryDirectory;
  sortDirectory(directory);
  await writeJSON(path, directory);
}

async function main(): Promise<void> {
  await Promise.all([
    sortDirectoryFile(DIRECTORIES.HOLLOWKNIGHT),
    sortDirectoryFile(DIRECTORIES.SILKSONG),
  ]);
}

await main();
