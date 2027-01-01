import { describe, expect, test, vi } from "vitest";
import type { Game } from "../src/lib/game-param.ts";
import { createLiveSplitIconData } from "../src/lib/image-util.ts";
import type { Config } from "../src/lib/lss.ts";
import { createSplitsXml } from "../src/lib/lss.ts";
import { splitsFunctions } from "../src/lib/splits.ts";

vi.mock("../src/lib/image-util", () => ({
  createLiveSplitIconData: vi.fn(async (url: string) => `icon:${url}`),
}));

const ssSplits = [
  { id: "StartNewGame" },
  { id: "BenchAny" },
  { id: "GainedCurse" },
  { id: "PlayerDeath" },
];

const silksongConfig: Config = {
  categoryName: "Category Name",
  gameName: "Hollow Knight: Silksong",
  splits: ssSplits,
};

const hkSplits = [
  { id: "BenchAny" },
  { id: "BeastsDenTrapBench" },
  { id: "PlayerDeath" },
  { id: "PathOfPain" },
];

const hkConfig: Config = {
  categoryName: "Category Name",
  endTriggeringAutosplit: false,
  gameName: "Hollow Knight",
  splits: hkSplits,
};

const baseConfig: Config = {
  categoryName: "Category Name",
  gameName: "Hollow Knight",
  splits: [{ id: "BenchAny" }],
};

describe("createSplitsXml", () => {
  describe("silksong", () => {
    test("should create splits xml for silksong", async () => {
      const splitsXml = await createSplitsXml(
        silksongConfig,
        "silksong",
        false,
      );
      expect(splitsXml).toBeDefined();
      expect(splitsXml).toContain(
        "<GameName>Hollow Knight: Silksong</GameName>",
      );
      expect(splitsXml).toContain("<CategoryName>Category Name</CategoryName>");
      expect(splitsXml).toContain(
        '<Setting type="string" value="StartNewGame"/>',
      );
      expect(splitsXml).toContain('<Setting type="string" value="BenchAny"/>');
      expect(splitsXml).toContain(
        '<Setting type="string" value="GainedCurse"/>',
      );
      expect(splitsXml).toContain(
        '<Setting type="string" value="PlayerDeath"/>',
      );
    });
  });
  describe("hollowknight", () => {
    test("should create splits xml for hollowknight", async () => {
      const splitsXml = await createSplitsXml(hkConfig, "hollowknight", false);
      expect(splitsXml).toBeDefined();
      expect(splitsXml).toContain("<GameName>Hollow Knight</GameName>");
      expect(splitsXml).toContain("<CategoryName>Category Name</CategoryName>");
      expect(splitsXml).toContain("<Split>BenchAny</Split>");
      expect(splitsXml).toContain("<Split>BeastsDenTrapBench</Split>");
      expect(splitsXml).toContain("<Split>PlayerDeath</Split>");
      expect(splitsXml).toContain("<Split>PathOfPain</Split>");
    });
  });

  test("should reject an invalid game", async () => {
    await expect(
      createSplitsXml(baseConfig, "x" as Game, false),
    ).rejects.toThrow("invalid game x");
  });

  test("should write variables, custom variables and platform", async () => {
    const xml = await createSplitsXml(
      {
        ...baseConfig,
        customVariables: { custom: "b" },
        variables: { platform: "PC" },
      },
      "hollowknight",
      false,
    );
    expect(xml).toContain('<Variable name="platform">PC</Variable>');
    expect(xml).toContain('<Variable name="custom">b</Variable>');
    expect(xml).toContain('<Platform usesEmulator="False">PC</Platform>');
  });

  test("should not pause on file select for All Glitches", async () => {
    const xml = await createSplitsXml(
      { ...baseConfig, variables: { glitch: "All Glitches" } },
      "silksong",
      false,
    );
    expect(xml).toContain(
      '<Setting id="pause_on_file_select" type="bool">False</Setting>',
    );
  });

  test("should include the ending split icon", async () => {
    const [id, url] = [...splitsFunctions("hollowknight").getIconURLs()][0] as [
      string,
      string,
    ];
    const xml = await createSplitsXml(
      {
        ...baseConfig,
        endingSplit: { icon: id },
        endTriggeringAutosplit: false,
      },
      "hollowknight",
      true,
    );
    expect(xml).toContain(`<![CDATA[icon:${url}]]>`);
  });

  test("should leave the ending icon empty when icons are off", async () => {
    const [id] = [...splitsFunctions("hollowknight").getIconURLs()][0] as [
      string,
      string,
    ];
    const xml = await createSplitsXml(
      {
        ...baseConfig,
        endingSplit: { icon: id },
        endTriggeringAutosplit: false,
      },
      "hollowknight",
      false,
    );
    expect(xml).not.toContain("CDATA");
  });

  test("should leave unknown icons empty", async () => {
    const xml = await createSplitsXml(
      {
        ...baseConfig,
        endingSplit: { icon: "NotAnIcon" },
        endTriggeringAutosplit: false,
        splits: [{ id: "NotASplit" }],
      },
      "hollowknight",
      true,
    );
    expect(xml).toContain("<Name>NotASplit</Name>");
    expect(xml).not.toContain("CDATA");
  });

  test("should still build splits when an icon fails to load", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {
      // keep the test output quiet
    });
    vi.mocked(createLiveSplitIconData).mockRejectedValueOnce(new Error("no"));
    const xml = await createSplitsXml(baseConfig, "hollowknight", true);
    expect(xml).not.toContain("CDATA");
    expect(error).toHaveBeenCalledTimes(2);
    error.mockRestore();
  });
});
