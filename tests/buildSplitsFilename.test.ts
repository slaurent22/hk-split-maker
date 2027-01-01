import { describe, expect, test } from "vitest";
import type { Config } from "../src/lib/lss.ts";
import { buildSplitsFileName } from "../src/lib/lss.ts";

const config: Config = {
  categoryName: "Category Name",
  gameName: "Hollow Knight",
  splits: [{ id: "BenchAny" }],
};

describe("buildSplitsFileName", () => {
  test("should default to splits", () => {
    expect(buildSplitsFileName(null)).toBe("splits");
    expect(buildSplitsFileName({ ...config, categoryName: "" })).toBe("splits");
  });

  test.each([
    ["No Main Menu Storage", "category_name-nmms"],
    ["All Glitches", "category_name-ag"],
    ["No Major Glitches", "category_name"],
  ])("should add the suffix for %s", (glitch, expected) => {
    expect(buildSplitsFileName({ ...config, variables: { glitch } })).toBe(
      expected,
    );
  });
});
