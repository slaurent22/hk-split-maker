import { glob, readFile, writeFile } from "node:fs/promises";
import process from "node:process";
import { stringifyConfig } from "../src/components/SplitMaker/utils/stringifyConfig.ts";

// resolves to true if the file wasn't already formatted
async function formatFile(path: string, check: boolean): Promise<boolean> {
  const before = await readFile(path, "utf8");
  const after = `${stringifyConfig(JSON.parse(before))}\n`;
  if (after === before) {
    return false;
  }
  if (!check) {
    await writeFile(path, after);
  }
  return true;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const check = args.includes("--check");
  const verbose = args.includes("--verbose");
  const patterns = args.filter((arg) => !arg.startsWith("--"));
  const paths: Array<string> = [];
  for await (const path of glob(patterns)) {
    paths.push(path);
  }

  if (paths.length === 0) {
    console.error("no config files matched");
    process.exitCode = 1;
  }

  const results = await Promise.all(
    paths.map(async (path) => {
      const changed = await formatFile(path, check);
      if (changed && verbose) {
        console.log(`${check ? "not formatted" : "formatted"}: ${path}`);
      }
      return changed;
    }),
  );

  if (check && results.includes(true)) {
    console.error(
      "One or more files are unformatted. Did you forget to run `npm run configs:format`?",
    );
    process.exitCode = 1;
  }
}

await main();
