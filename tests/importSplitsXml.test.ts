import { describe, expect, test } from "vitest";
import type { Game } from "../src/lib/game-param";
import { importSplitsXml } from "../src/lib/lss";
import { splitsFunctions } from "../src/lib/splits";
import hk_custom_offset_lss from "./fixtures/hk_custom_offset.lss?raw";
import hk_path_of_pain_lss from "./fixtures/hk_path_of_pain.lss?raw";
import hk_pause_on_main_menu_false_lss from "./fixtures/hk_pause_on_main_menu_false.lss?raw";
import hk_pause_on_main_menu_missing_1_lss from "./fixtures/hk_pause_on_main_menu_missing_1.lss?raw";
import hk_pause_on_main_menu_missing_2_lss from "./fixtures/hk_pause_on_main_menu_missing_2.lss?raw";
import hk_vanilla_lss from "./fixtures/hk_vanilla.lss?raw";
import ss_custom_name_lss from "./fixtures/ss_custom_name.lss?raw";
import ss_custom_offset_lss from "./fixtures/ss_custom_offset.lss?raw";
import ss_custom_variables_lss from "./fixtures/ss_custom_variables.lss?raw";
import ss_no_autosplitter_lss from "./fixtures/ss_no_autosplitter.lss?raw";
import ss_no_category_name_lss from "./fixtures/ss_no_category_name.lss?raw";
import ss_pause_on_file_select_false_lss from "./fixtures/ss_pause_on_file_select_false.lss?raw";
import ss_pause_on_file_select_missing_1_lss from "./fixtures/ss_pause_on_file_select_missing_1.lss?raw";
import ss_pause_on_file_select_missing_2_lss from "./fixtures/ss_pause_on_file_select_missing_2.lss?raw";
import ss_repeating_splitid_lss from "./fixtures/ss_repeating_splitid.lss?raw";
import ss_subsplits_lss from "./fixtures/ss_subsplits.lss?raw";
import ss_vanilla_lss from "./fixtures/ss_vanilla.lss?raw";
import ss_variables_lss from "./fixtures/ss_variables.lss?raw";

const run = (body: string): string => `<Run>${body}</Run>`;
const settings = (body: string): string =>
  `<AutoSplitterSettings>${body}</AutoSplitterSettings>`;
const hkSettings = (
  ordered = "True",
  splits = "<Split>BenchAny</Split>",
): string =>
  settings(`<Ordered>${ordered}</Ordered><Splits>${splits}</Splits>`);
const wasmSettings = (start: string, extra = ""): string =>
  `<CustomSettings>
    <Setting id="script_name" type="string" value="x"/>
    ${extra}
    <Setting id="splits" type="list">
      <Setting type="string" value="${start}"/>
      <Setting type="string" value="BenchAny"/>
    </Setting>
  </CustomSettings>`;
const component = (path: string, body: string): string =>
  `<Components><Component><Path>${path}</Path>${body}</Component></Components>`;
const RUNTIME = "LiveSplit.AutoSplittingRuntime.dll";

describe("importSplitsXml", () => {
  describe("hollowknight", () => {
    test("should import hk vanilla splits", () => {
      const config = importSplitsXml(hk_vanilla_lss, "hollowknight");
      expect(config.categoryName).toBe("Category Name");
      expect(config.gameName).toBe("Hollow Knight");
      expect(config.splitIds).toStrictEqual(["BenchAny", "PlayerDeath"]);
      expect(config.pauseOnMainMenu).toBe(true);
      expect(config.pauseOnFileSelect).toBe(undefined);
    });

    test("should import hk path of pain splits", () => {
      const config = importSplitsXml(hk_path_of_pain_lss, "hollowknight");
      expect(config.categoryName).toBe("Path of Pain");
      expect(config.endTriggeringAutosplit).toBe(true);
      expect(config.endingSplit).toBe(undefined);
      expect(config.gameName).toBe("Hollow Knight");
      expect(config.icons).toBe(undefined);
      expect(config.names).toStrictEqual({
        PathOfPain: "Room 4",
        PathOfPainTransition1: "Room 1",
        PathOfPainTransition2: "Room 2",
        PathOfPainTransition3: "Room 3",
      });
      expect(config.offset).toBe(undefined);
      expect(config.ordered).toBe(undefined);
      expect(config.splitIds.length).toBe(4);
      expect(config.startTriggeringAutosplit).toBe("PathOfPainEntry");
      expect(config.variables).toBe(undefined);
      expect(config.customVariables).toBe(undefined);
    });

    test("should import hk custom offset splits", () => {
      const config = importSplitsXml(hk_custom_offset_lss, "hollowknight");
      expect(config.offset).toBe("00:00:21.76");
    });

    test("should import hk splits with PauseOnMainMenu False", () => {
      const config = importSplitsXml(
        hk_pause_on_main_menu_false_lss,
        "hollowknight",
      );
      expect(config.pauseOnMainMenu).toBe(false);
    });

    test("should import hk splits with PauseOnMainMenu missing", () => {
      const config = importSplitsXml(
        hk_pause_on_main_menu_false_lss,
        "hollowknight",
      );
      expect(config.pauseOnMainMenu).toBe(false);
    });

    test.each([
      [hk_pause_on_main_menu_missing_1_lss],
      [hk_pause_on_main_menu_missing_2_lss],
    ])("should import hk splits with PauseOnMainMenu missing", (lss) => {
      const config = importSplitsXml(lss, "hollowknight");
      expect(config.pauseOnMainMenu).toBe(undefined);
    });
  });
  describe("silksong", () => {
    test("should import silksong vanilla splits", () => {
      const config = importSplitsXml(ss_vanilla_lss, "silksong");
      expect(config.categoryName).toBe("Category Name");
      expect(config.gameName).toBe("Hollow Knight: Silksong");
      expect(config.pauseOnFileSelect).toBe(true);
      expect(config.pauseOnMainMenu).toBe(undefined);
    });
    test("should import silksong no category name splits", () => {
      const config = importSplitsXml(ss_no_category_name_lss, "silksong");
      expect(config.categoryName).toBe("Any%");
    });
    test("should throw for silksong no autosplitter splits", () => {
      expect(() => importSplitsXml(ss_no_autosplitter_lss, "silksong")).toThrow(
        "Failed to import splits: missing AutoSplitterSettings",
      );
    });
    test("should import silksong custom offset splits", () => {
      const config = importSplitsXml(ss_custom_offset_lss, "silksong");
      expect(config.offset).toBe("00:00:21.76");
    });
    test("should import silksong variables", () => {
      const config = importSplitsXml(ss_variables_lss, "silksong");
      expect(config.variables).toBeDefined();
      expect(config.variables?.key).toBe("value");
    });
    test("should import silksong custom variables", () => {
      const config = importSplitsXml(ss_custom_variables_lss, "silksong");
      expect(config.customVariables).toBeDefined();
      expect(config.customVariables?.key).toBe("value");
    });
    test("should import silksong subsplits", () => {
      const config = importSplitsXml(ss_subsplits_lss, "silksong");
      expect(config.splitIds).toStrictEqual([
        "StartNewGame",
        "BenchAny",
        "-Groal",
        "PlayerDeath",
      ]);
    });
    test("should import silksong with repeating split IDs", () => {
      const config = importSplitsXml(ss_repeating_splitid_lss, "silksong");
      expect(config.splitIds).toStrictEqual([
        "StartNewGame",
        "BenchAny",
        "-Groal",
        "BenchAny",
        "PlayerDeath",
      ]);
      expect(config.names).toStrictEqual({
        BenchAny: ["First Bench", "Second Bench"],
      });
    });
    test("should import silksong with custom names", () => {
      const config = importSplitsXml(ss_custom_name_lss, "silksong");
      expect(config.splitIds).toStrictEqual([
        "StartNewGame",
        "EndingSplit",
        "PlayerDeath",
        "EndingSplit",
      ]);
      expect(config.names).toStrictEqual({
        EndingSplit: ["Grand Mother Silk", "Lost Lace"],
      });
    });
    test("should import silksong splits with pause_on_file_select False", () => {
      const config = importSplitsXml(
        ss_pause_on_file_select_false_lss,
        "silksong",
      );
      expect(config.pauseOnFileSelect).toBe(false);
    });

    test.each([
      [ss_pause_on_file_select_missing_1_lss],
      [ss_pause_on_file_select_missing_2_lss],
    ])(
      "should import silksong splits with pause_on_file_select missing",
      (lss) => {
        const config = importSplitsXml(lss, "silksong");
        expect(config.pauseOnMainMenu).toBe(undefined);
      },
    );
  });

  test("should reject an invalid game", () => {
    expect(() => importSplitsXml("<Run/>", "x" as Game)).toThrow(
      "invalid game x",
    );
  });

  test("should reject unordered splits", () => {
    expect(() =>
      importSplitsXml(run(hkSettings("False")), "hollowknight"),
    ).toThrow("Ordered must be True");
  });

  test("should reject missing splits", () => {
    expect(() => importSplitsXml(run(settings("")), "hollowknight")).toThrow(
      "missing AutoSplitterSettings Splits",
    );
    expect(() =>
      importSplitsXml(run(settings("<CustomSettings/>")), "silksong"),
    ).toThrow("missing splits");
  });

  test.each([
    ["LegacyStart", "", undefined, undefined],
    [
      "PlayerDeath",
      '<Setting id="pause_on_main_menu" type="bool">False</Setting>',
      "PlayerDeath",
      false,
    ],
  ])(
    "should import hk WASM settings starting on %s",
    (start, extra, expectedStart, expectedPause) => {
      const imported = importSplitsXml(
        run(settings(wasmSettings(start, extra))),
        "hollowknight",
      );
      expect(imported.splitIds).toStrictEqual(["BenchAny"]);
      expect(imported.startTriggeringAutosplit).toBe(expectedStart);
      expect(imported.pauseOnMainMenu).toBe(expectedPause);
    },
  );

  test("should read settings from the runtime component", () => {
    const xml = run(
      component(RUNTIME, `<Settings>${wasmSettings("LegacyStart")}</Settings>`),
    );
    expect(importSplitsXml(xml, "hollowknight").splitIds).toStrictEqual([
      "BenchAny",
    ]);
  });

  test.each([[component("Other.dll", "")], [component(RUNTIME, "")]])(
    "should reject components without settings",
    (body) => {
      expect(() => importSplitsXml(run(body), "silksong")).toThrow(
        "missing AutoSplitterSettings",
      );
    },
  );

  test("should turn custom and empty names into templates", () => {
    const { name } = splitsFunctions("hollowknight")
      .parseSplitsDefinitions()
      .get("BenchAny") as { name: string };
    const splits = "<Split>BenchAny</Split>".repeat(2);
    const segments = ["", `My ${name}`]
      .map((n) => `<Segment><Name>${n}</Name></Segment>`)
      .join("");
    const imported = importSplitsXml(
      run(`<Segments>${segments}</Segments>${hkSettings("True", splits)}`),
      "hollowknight",
    );
    expect(imported.names).toStrictEqual({ BenchAny: ["%s", "My %s"] });
  });

  test("should cope with missing and unnamed elements", () => {
    const imported = importSplitsXml(
      run(`<Metadata>
          <Variables><Variable>a</Variable></Variables>
          <CustomVariables><Variable>b</Variable></CustomVariables>
        </Metadata>
        <Segments>
          <Segment/><Segment><Name>End</Name></Segment><Segment/>
        </Segments>
        ${hkSettings()}`),
      "hollowknight",
    );
    expect(imported.variables).toBe(undefined);
    expect(imported.customVariables).toBe(undefined);
    expect(imported.endingSplit).toStrictEqual({ name: "End" });
  });

  test("should treat a hk WASM setting without a value as empty", () => {
    const xml = run(
      settings(`<CustomSettings><Setting id="splits">
        <Setting value="LegacyStart"/><Setting/>
      </Setting></CustomSettings>`),
    );
    expect(importSplitsXml(xml, "hollowknight").splitIds).toStrictEqual([""]);
  });

  test("should use ManualSplit for a setting without a value", () => {
    const xml = run(
      settings(`<CustomSettings><Setting id="splits">
        <Setting value="StartNewGame"/><Setting/>
      </Setting></CustomSettings>`),
    );
    expect(importSplitsXml(xml, "silksong").splitIds).toStrictEqual([
      "StartNewGame",
      "ManualSplit",
    ]);
  });
});
