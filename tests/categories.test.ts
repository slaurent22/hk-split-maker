import { describe, expect, test } from "vitest";
import {
  getCategoryConfigJSON,
  getCategoryDirectory,
} from "../src/lib/categories.ts";
import { VALID_GAMES } from "../src/lib/game-param.ts";
import type { Split } from "../src/lib/lss.ts";

const cases = VALID_GAMES.flatMap((game) =>
  Object.values(getCategoryDirectory(game))
    .flat()
    .map(({ fileName }) => ({ fileName, game })),
);

describe("getCategoryConfigJSON", () => {
  test("finds at least one category to check", () => {
    expect(cases.length).toBeGreaterThan(0);
  });

  test.each(cases)(
    "imports $game/$fileName > splits is an array of Split",
    async ({ fileName, game }) => {
      const json = await getCategoryConfigJSON(fileName, game);
      expect(json).toBeTypeOf("string");

      const parsed = JSON.parse(json);
      expect(parsed).toMatchObject({ splits: expect.any(Array) });
      const { splits } = parsed;
      expect(
        splits.filter((split: Split) => typeof split.id !== "string"),
      ).toStrictEqual([]);
    },
  );
});
