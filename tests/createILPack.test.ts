import { describe, expect, test, vi } from "vitest";
import type { Config } from "../src/lib/lss";
import { createILPack, importSplitsXml } from "../src/lib/lss";

const pop = {
  categoryName: "Path of Pain",
  endTriggeringAutosplit: true,
  gameName: "Hollow Knight",
  pauseOnMainMenu: true,
  splits: [
    { name: "Room 1", splitId: "PathOfPainTransition1" },
    { name: "Room 2", splitId: "PathOfPainTransition2" },
    { name: "Room 3", splitId: "PathOfPainTransition3" },
    { name: "Room 4", splitId: "PathOfPain" },
  ],
  startTriggeringAutosplit: "PathOfPainEntry",
};

// Icon URLs are site paths that only resolve in the browser, so the real
// fetch fails under node. Stub the loader with data derived from the URL.
vi.mock("../src/lib/image-util", () => ({
  createLiveSplitIconData: async (url: string) => `icon:${url}`,
}));

const hkSplits = [
  { splitId: "BenchAny" },
  { splitId: "BeastsDenTrapBench" },
  { splitId: "PlayerDeath" },
  { splitId: "PathOfPain" },
];

const hkConfig: Config = {
  categoryName: "Category Name",
  endTriggeringAutosplit: true,
  gameName: "Hollow Knight",
  splits: hkSplits,
};

const ssSplits = [
  { splitId: "StartNewGame" },
  { splitId: "BenchAny" },
  { splitId: "GainedCurse" },
  { splitId: "PlayerDeath" },
];

const silksongConfig: Config = {
  categoryName: "Category Name",
  gameName: "Hollow Knight: Silksong",
  splits: ssSplits,
};

describe("createILPack", () => {
  test("should throw when config is missing", async () => {
    await expect(createILPack(null, "hollowknight", false)).rejects.toThrow(
      "Invalid app state, splitConfig missing",
    );
  });

  describe("hollowknight", () => {
    test("should create one IL per split when endTriggeringAutosplit is true", async () => {
      const { output, outputNames, zipName } = await createILPack(
        hkConfig,
        "hollowknight",
        false,
      );

      expect(zipName).toBe("category_name_il_pack.zip");
      expect(outputNames).toStrictEqual([
        "000_BenchAny.lss",
        "001_BeastsDenTrapBench.lss",
        "002_PlayerDeath.lss",
        "003_PathOfPain.lss",
      ]);

      const ils = output.map((lss) => importSplitsXml(lss, "hollowknight"));
      expect(ils.map(({ splits }) => splits)).toStrictEqual(
        hkSplits.map((split) => [split]),
      );
      expect(
        ils.map(({ startTriggeringAutosplit }) => startTriggeringAutosplit),
      ).toStrictEqual([
        undefined,
        "BenchAny",
        "BeastsDenTrapBench",
        "PlayerDeath",
      ]);
      for (const il of ils) {
        expect(il.categoryName).toBe("Category Name ILs");
        expect(il.gameName).toBe("Hollow Knight");
        expect(il.endTriggeringAutosplit).toBe(true);
        expect(il.endingSplit).toBe(undefined);
      }
    });

    test("should add a credits IL after the last split when endTriggeringAutosplit is false", async () => {
      const config: Config = {
        ...hkConfig,
        endingSplit: { name: "The Hollow Knight" },
        endTriggeringAutosplit: false,
      };
      const { output, outputNames } = await createILPack(
        config,
        "hollowknight",
        false,
      );

      expect(outputNames).toStrictEqual([
        "000_BenchAny.lss",
        "001_BeastsDenTrapBench.lss",
        "002_PlayerDeath.lss",
        "003_PathOfPain.lss",
        "004_EndingSplit.lss",
      ]);

      const ils = output.map((lss) => importSplitsXml(lss, "hollowknight"));
      expect(ils.map(({ splits }) => splits)).toStrictEqual([
        ...hkSplits.map((split) => [split]),
        [{ name: "The Hollow Knight", splitId: "EndingSplit" }],
      ]);
      expect(
        ils.map(({ startTriggeringAutosplit }) => startTriggeringAutosplit),
      ).toStrictEqual([
        undefined,
        "BenchAny",
        "BeastsDenTrapBench",
        "PlayerDeath",
        "PathOfPain",
      ]);
      for (const il of ils) {
        expect(il.endTriggeringAutosplit).toBe(true);
      }

      // the credits IL is named after the endingSplit
      expect(output[4]).toContain("<Name>The Hollow Knight</Name>");
    });

    test("should name the credits IL End when endingSplit is missing", async () => {
      const config: Config = {
        ...hkConfig,
        endTriggeringAutosplit: false,
        splits: [{ splitId: "BenchAny" }],
      };
      const { output, outputNames } = await createILPack(
        config,
        "hollowknight",
        false,
      );

      expect(outputNames).toStrictEqual([
        "000_BenchAny.lss",
        "001_EndingSplit.lss",
      ]);
      expect(output[1]).toContain("<Name>End</Name>");
    });

    test("should start the first IL on startTriggeringAutosplit", async () => {
      const config: Config = {
        ...hkConfig,
        splits: [
          { splitId: "PathOfPainTransition1" },
          { splitId: "PathOfPain" },
        ],
        startTriggeringAutosplit: "PathOfPainEntry",
      };
      const { output, outputNames } = await createILPack(
        config,
        "hollowknight",
        false,
      );

      expect(outputNames).toStrictEqual([
        "000_PathOfPainTransition1.lss",
        "001_PathOfPain.lss",
      ]);
      const ils = output.map((lss) => importSplitsXml(lss, "hollowknight"));
      expect(
        ils.map(({ startTriggeringAutosplit }) => startTriggeringAutosplit),
      ).toStrictEqual(["PathOfPainEntry", "PathOfPainTransition1"]);
      expect(ils.map(({ splits }) => splits)).toStrictEqual([
        [{ splitId: "PathOfPainTransition1" }],
        [{ splitId: "PathOfPain" }],
      ]);
    });

    test("should give each IL its own start trigger when icons are included", async () => {
      // The builtin Path of Pain category, downloaded with icons: building a
      // file waits for its icons, so each IL must not share the template.
      const { output, outputNames } = await createILPack(
        pop as Config,
        "hollowknight",
        true,
      );

      expect(outputNames).toStrictEqual([
        "000_PathOfPainTransition1.lss",
        "001_PathOfPainTransition2.lss",
        "002_PathOfPainTransition3.lss",
        "003_PathOfPain.lss",
      ]);
      const ils = output.map((lss) => importSplitsXml(lss, "hollowknight"));
      expect(
        ils.map(({ startTriggeringAutosplit }) => startTriggeringAutosplit),
      ).toStrictEqual([
        "PathOfPainEntry",
        "PathOfPainTransition1",
        "PathOfPainTransition2",
        "PathOfPainTransition3",
      ]);
      expect(ils.map(({ splits }) => splits)).toStrictEqual(
        pop.splits.map((split) => [split]),
      );
      for (const lss of output) {
        expect(lss).toContain("<Icon><![CDATA[icon:/src/asset/");
      }
    });

    test("should group subsplits into the IL of the following split", async () => {
      const config: Config = {
        ...hkConfig,
        splits: [
          { splitId: "-BenchAny" },
          { splitId: "BeastsDenTrapBench" },
          { splitId: "PlayerDeath" },
        ],
      };
      const { output, outputNames } = await createILPack(
        config,
        "hollowknight",
        false,
      );

      expect(outputNames).toStrictEqual([
        "000_BeastsDenTrapBench.lss",
        "001_PlayerDeath.lss",
      ]);
      const ils = output.map((lss) => importSplitsXml(lss, "hollowknight"));
      expect(ils.map(({ splits }) => splits)).toStrictEqual([
        [{ splitId: "-BenchAny" }, { splitId: "BeastsDenTrapBench" }],
        [{ splitId: "PlayerDeath" }],
      ]);
      expect(ils[1].startTriggeringAutosplit).toBe("BeastsDenTrapBench");
    });
    test("should carry pauseOnMainMenu into every IL", async () => {
      const config: Config = {
        ...hkConfig,
        endTriggeringAutosplit: false,
        pauseOnMainMenu: false,
      };
      const { output } = await createILPack(config, "hollowknight", false);

      expect(output).toHaveLength(hkSplits.length + 1);
      for (const lss of output) {
        expect(importSplitsXml(lss, "hollowknight").pauseOnMainMenu).toBe(
          false,
        );
      }
    });

    test("should not add EndingSplit to the caller's names", async () => {
      const splits = [
        { name: "Bench", splitId: "BenchAny" },
        { splitId: "BeastsDenTrapBench" },
        { splitId: "PlayerDeath" },
        { splitId: "PathOfPain" },
      ];
      const config: Config = {
        ...hkConfig,
        endTriggeringAutosplit: false,
        splits,
      };
      const { output } = await createILPack(config, "hollowknight", false);

      expect(output.at(-1)).toContain("<Name>End</Name>");
      expect(config.splits).toStrictEqual(splits);
    });
  });

  describe("silksong", () => {
    test("should create one IL per split, starting on the previous split", async () => {
      const { output, outputNames } = await createILPack(
        silksongConfig,
        "silksong",
        false,
      );

      expect(outputNames).toStrictEqual([
        "000_BenchAny.lss",
        "001_GainedCurse.lss",
        "002_PlayerDeath.lss",
      ]);
      const ils = output.map((lss) => importSplitsXml(lss, "silksong"));
      expect(ils.map(({ splits }) => splits)).toStrictEqual([
        [{ splitId: "StartNewGame" }, { splitId: "BenchAny" }],
        [{ splitId: "BenchAny" }, { splitId: "GainedCurse" }],
        [{ splitId: "GainedCurse" }, { splitId: "PlayerDeath" }],
      ]);
    });

    test("should carry pauseOnFileSelect into every IL", async () => {
      const { output } = await createILPack(
        { ...silksongConfig, pauseOnFileSelect: true },
        "silksong",
        false,
      );

      expect(output).toHaveLength(3);
      for (const lss of output) {
        expect(lss).toContain(
          '<Setting id="pause_on_file_select" type="bool">True</Setting>',
        );
      }
    });
  });
});
