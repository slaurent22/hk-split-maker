import type { Config } from "../../../lib/lss";

export function stringifyConfig(config: Partial<Config>): string {
  if (!config.splits?.length) {
    return JSON.stringify(config, null, 4);
  }

  const lines = config.splits.map(({ splitId, name, icon, ...rest }) => {
    // biome-ignore assist/source/useSortedKeys: output order is intentional
    const ordered = { splitId, name, icon, ...rest };
    const fields = Object.entries(ordered)
      .filter(([, value]) => value !== undefined)
      .map(
        ([key, value]) => `${JSON.stringify(key)}: ${JSON.stringify(value)}`,
      );
    return `        {${fields.join(", ")}}`;
  });

  const json = JSON.stringify({ ...config, splits: [] }, null, 4);
  // a function, so that "$" in a name isn't treated as a replacement pattern
  return json.replace(
    '"splits": []',
    () => `"splits": [\n${lines.join(",\n")}\n    ]`,
  );
}
