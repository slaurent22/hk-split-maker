import { describe, expect, test } from "vitest";
import {
  DEFAULT_GAME,
  parseGameParam,
  startupNavigator,
} from "../src/lib/game-param.ts";

describe("parseGameParam", () => {
  test("should accept known games", () => {
    expect(parseGameParam("hollowknight")).toBe("hollowknight");
    expect(parseGameParam("silksong")).toBe("silksong");
  });

  test("should reject a missing game", () => {
    expect(parseGameParam(null)).toBeNull();
    expect(parseGameParam("")).toBeNull();
  });

  test("should reject an unknown game", () => {
    expect(parseGameParam("hollowknight2")).toBeNull();
    expect(parseGameParam("Silksong")).toBeNull();
  });
});

describe("startupNavigator", () => {
  test("should redirect to the default game", () => {
    const params = new URLSearchParams();
    const hash = "";
    const { newParams, shouldNavigate } = startupNavigator(params, hash);
    expect(newParams.get("game")).toBe(DEFAULT_GAME);
    expect(newParams.has("builtin")).toBe(false);
    expect(shouldNavigate).toBe(true);
  });

  test("should replace an unknown game and keep other params", () => {
    const params = new URLSearchParams("builtin=any&game=nope");
    const hash = "";
    const { newParams, shouldNavigate } = startupNavigator(params, hash);
    expect(newParams.get("game")).toBe(DEFAULT_GAME);
    expect(newParams.get("builtin")).toBe("any");
    expect(shouldNavigate).toBe(true);
  });

  test("should redirect a holowknight legacy #category link to a builtin", () => {
    const params = new URLSearchParams();
    const hash = "#any";
    const { newParams, shouldNavigate } = startupNavigator(params, hash);
    expect(newParams.get("game")).toBe(DEFAULT_GAME);
    expect(newParams.get("builtin")).toBe("any");
    expect(shouldNavigate).toBe(true);
  });

  test("should redirect a silksong legacy #category link to a builtin", () => {
    const params = new URLSearchParams("game=silksong");
    const hash = "#any";
    const { newParams, shouldNavigate } = startupNavigator(params, hash);
    expect(newParams.get("game")).toBe("silksong");
    expect(newParams.get("builtin")).toBe("any");
    expect(shouldNavigate).toBe(true);
  });

  test.each([
    ["builtin=any&game=silksong", "game=silksong&builtin=any"],
    ["a=1&game=silksong&b=2", "game=silksong&a=1&b=2"],
    ["builtin=any&game=nope", `game=${DEFAULT_GAME}&builtin=any`],
    ["builtin=any", `game=${DEFAULT_GAME}&builtin=any`],
  ])("should move game to the front of ?%s", (paramstring, expected) => {
    const params = new URLSearchParams(paramstring);
    const { newParams, shouldNavigate } = startupNavigator(params, "");
    expect(newParams.toString()).toBe(expected);
    expect(shouldNavigate).toBe(true);
  });

  test.each([
    ["game=silksong", ""],
    ["game=hollowknight", ""],
    ["game=silksong&builtin=any", ""],
  ])("should not navigate hksplitmaker.com/?%s#%s", (paramstring, hash) => {
    const params = new URLSearchParams(paramstring);
    const { shouldNavigate } = startupNavigator(params, hash);
    expect(shouldNavigate).toBe(false);
  });
});
