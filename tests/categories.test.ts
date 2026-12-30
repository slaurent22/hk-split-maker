import { describe, expect, test } from "vitest";
import {
  getCategoryConfigJSON,
  getCategoryDirectory,
} from "../src/lib/categories";
import { VALID_GAMES } from "../src/lib/game-param";
import type { Split } from "../src/lib/lss";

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
    "imports $game/$fileName > splitIds is an array of strings",
    async ({ fileName, game }) => {
      const json = await getCategoryConfigJSON(fileName, game);
      expect(json).toBeTypeOf("string");

      const parsed = JSON.parse(json);
      expect(parsed).toMatchObject({ splits: expect.any(Array) });
      const { splits } = parsed;
      expect(
        splits.filter((split: Split) => typeof split.splitId !== "string"),
      ).toStrictEqual([]);
    },
  );
});
