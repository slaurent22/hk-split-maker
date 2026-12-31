import { readFile, writeFile } from "node:fs/promises";
import { stringifyConfig } from "../src/components/SplitMaker/utils/stringifyConfig.ts";
import type { Config } from "../src/lib/lss.ts";

export async function readJSON<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(path, "utf8"));
}

export async function writeJSON(path: string, obj: unknown): Promise<void> {
  const output = `${JSON.stringify(obj, null, 4)}\n`;
  await writeFile(path, output);
}

export async function writeConfig(
  path: string,
  obj: Partial<Config>,
): Promise<void> {
  const output = `${stringifyConfig(obj)}\n`;
  await writeFile(path, output);
}
