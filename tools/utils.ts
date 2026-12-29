import { readFile, writeFile } from "node:fs/promises";

export async function readJSON<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(path, "utf8"));
}

export async function writeJSON(path: string, obj: unknown): Promise<void> {
  const output = `${JSON.stringify(obj, null, 4)}\n`;
  await writeFile(path, output);
}
