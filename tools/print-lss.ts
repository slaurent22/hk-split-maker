/**
 * Usage: npx tsx print-lss.ts <file.lss> [hollowknight|silksong]
 * Lives in tools/.
 */
/** biome-ignore-all lint/nursery/useExplicitType: I can't be bothered */
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import type { Game } from "../src/lib/game-param.ts";

// the app code imports icons, which Node can't load, so stub them out
registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith(".png")) {
      return {
        format: "module",
        shortCircuit: true,
        source: 'export default "";',
      };
    }
    return nextLoad(url, context);
  },
});

// imported dynamically so that the hook above is registered first
const { importSplitsXml, isAutosplitIdSubsplit } = await import(
  "../src/lib/lss.ts"
);
const { splitsFunctions } = await import("../src/lib/splits.ts");

const [path, gameArg] = process.argv.slice(2);
if (!(path && gameArg)) {
  console.error("Usage: print-lss.ts <file.lss> [hollowknight|silksong]");
  process.exit(1);
}
if (!["hollowknight", "silksong"].includes(gameArg)) {
  console.error("Usage: print-lss.ts <file.lss> [hollowknight|silksong]");
  process.exit(1);
}

// strip a leading byte order mark, if any
const xml = readFileSync(path, "utf8").replace(/^\uFEFF/u, "");
const game = (gameArg as Game | undefined) ?? "hollowknight";
const { names, splitIds, ...rest } = importSplitsXml(xml, game);
const definitions = splitsFunctions(game).parseSplitsDefinitions();

const seen = new Map<string, number>();
const rows = splitIds.map((splitId) => {
  const { autosplitId } = isAutosplitIdSubsplit(splitId);
  const occurrence = seen.get(autosplitId) ?? 0;
  seen.set(autosplitId, occurrence + 1);

  const override = names?.[autosplitId];
  const template =
    typeof override === "string" ? override : override?.[occurrence];
  const defaultName = definitions.get(autosplitId)?.name ?? autosplitId;
  const name = template?.replaceAll("%s", defaultName);

  // only show names that differ from the default
  return { name: name === defaultName ? undefined : name, splitId };
});

const width = 2 + Math.max(0, ...rows.map(({ splitId }) => splitId.length));

console.log(JSON.stringify(rest, null, 2));
console.log("\nsplits:");
for (const { splitId, name } of rows) {
  console.log(name ? `  ${splitId.padEnd(width, ".")}${name}` : `  ${splitId}`);
}
