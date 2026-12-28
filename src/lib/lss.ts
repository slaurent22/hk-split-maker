import type { Document, Element } from "@xmldom/xmldom";
import { DOMParser } from "@xmldom/xmldom";
import type { Game } from "../lib/game-param";
import { createLiveSplitIconData } from "./image-util";
import { splitsFunctions } from "./splits";
import type { SplitDefinition } from "./splits-shared";
import type { XmlNode } from "./xml";
import {
  boolParse,
  boolParseStrict,
  boolRepr,
  cdataEl,
  el,
  findByAttr,
  getTextContent,
  getTextContentByTagName,
  serializeXml,
  textEl,
} from "./xml";

export interface Config {
  categoryName: string;
  customVariables?: Record<string, string>;
  endingSplit?: {
    name?: string;
    icon?: string;
  };
  endTriggeringAutosplit?: boolean;
  gameName: string;
  icons?: Record<string, string | Array<string>>;
  names?: Record<string, string | Array<string>>;
  offset?: string;
  ordered?: boolean;
  pauseOnFileSelect?: boolean;
  pauseOnMainMenu?: boolean;
  splitIds: Array<string>;
  startTriggeringAutosplit?: string;
  variables?: Record<string, string>;
}

interface SplitV2 {
  icon?: string;
  name?: string;
  splitId: string;
}

export interface ConfigV2 {
  categoryName: string;
  customVariables?: Record<string, string>;
  endingSplit?: {
    name?: string;
    icon?: string;
  };
  endTriggeringAutosplit?: boolean;
  gameName: string;
  offset?: string;
  ordered?: boolean;
  pauseOnFileSelect?: boolean;
  pauseOnMainMenu?: boolean;
  splits: Array<SplitV2>;
  startTriggeringAutosplit?: string;
  variables?: Record<string, string>;
}

interface CommonParsedAutoSplitterSettings {
  // autosplitIds vs splitIds: autosplitIds do not contain "-" for subsplits, splitIds can
  autosplitIds: Array<string>;
}

interface ParsedHKAutoSplitterSettings
  extends CommonParsedAutoSplitterSettings {
  endTriggeringAutosplit: boolean;
  ordered?: boolean;
  pauseOnMainMenu: boolean | undefined;
  startTriggeringAutosplit?: string;
}

interface ParsedSSAutosplitterSettings
  extends CommonParsedAutoSplitterSettings {
  pauseOnFileSelect: boolean | undefined;
}

interface ParsedSplitId {
  autosplitId: string;
  iconId: string;
  name: string;
  subsplit: boolean;
}

const DEFAULT_OFFSET = "00:00:00";

export const SUB_SPLIT_RE = /-(?<name>.+)/u;

export function buildSplitsFileName(splitsConfig: Config | null): string {
  if (!splitsConfig) {
    return "splits";
  }
  const filename = (splitsConfig?.categoryName || "splits")
    .toLowerCase() // Make file name compatible:
    .replace(/['"]/gu, "") // remove ' and "
    .replace(/[^a-z0-9]/giu, "_") // replace non-alphanum with _
    .replace(/^_+|_+$/gu, "") // remove outer _
    .replace(/^_+|_+$/gu, "") // remove outer _
    .replace(/_{2,}/gu, "_"); // join multiple _
  let suffix = "";
  if (splitsConfig.variables?.glitch) {
    const glitch = splitsConfig.variables?.glitch;
    switch (glitch) {
      case "No Main Menu Storage":
        suffix = "-nmms";
        break;
      case "All Glitches":
        suffix = "-ag";
        break;
      default:
        break; // nmg categories don't need suffix
    }
  }
  return `${filename}${suffix}`;
}

function getSegmentNode(name: string, iconData = ""): XmlNode {
  return el("Segment", [
    textEl("Name", name),
    cdataEl("Icon", iconData),
    el("SplitTimes", [el("SplitTime", [], { name: "Personal Best" })]),
    textEl("BestSegmentTime", ""),
    textEl("SegmentHistory", ""),
  ]);
}

function getVariableNode(name: string, value: string): XmlNode {
  return textEl("Variable", value, { name });
}

function getVariablesNode(config: Config | ConfigV2): XmlNode {
  const variableNodes: Array<XmlNode> = [];

  if (config.variables) {
    for (const [key, value] of Object.entries(config.variables)) {
      variableNodes.push(getVariableNode(key, value));
    }
  }

  return el("Variables", variableNodes);
}

function getCustomVariablesNode(config: Config | ConfigV2): XmlNode {
  const customVariableNodes: Array<XmlNode> = [];

  if (config.customVariables) {
    for (const [key, value] of Object.entries(config.customVariables)) {
      customVariableNodes.push(getVariableNode(key, value));
    }
  }

  return el("CustomVariables", customVariableNodes);
}

function getMetadataNode(config: Config | ConfigV2): XmlNode {
  const platformAttrs = { usesEmulator: boolRepr(false) };
  const platformNode = config.variables?.platform
    ? textEl("Platform", config.variables.platform, platformAttrs)
    : el("Platform", [], platformAttrs);

  return el("Metadata", [
    el("Run", [], { id: "" }),
    platformNode,
    getVariablesNode(config),
    getCustomVariablesNode(config),
  ]);
}

export function isAutosplitIdSubsplit(autosplitId: string): {
  subsplit: boolean;
  autosplitId: string;
} {
  const name = SUB_SPLIT_RE.exec(autosplitId)?.groups?.name;
  return name
    ? { autosplitId: name, subsplit: true }
    : { autosplitId, subsplit: false };
}

export function isAutosplitIdSubsplitV2(split: SplitV2): {
  subsplit: boolean;
  autosplitId: string;
} {
  const subSplitMatch = SUB_SPLIT_RE.exec(split.splitId);
  if (subSplitMatch) {
    if (!subSplitMatch.groups) {
      throw new Error(`Failed to parse name out of "${split.splitId}"`);
    }
    return { autosplitId: subSplitMatch.groups.name, subsplit: true };
  }
  return { autosplitId: split.splitId, subsplit: false };
}

function silksongScriptNameNode(): XmlNode {
  return el("Setting", [], {
    id: "script_name",
    type: "string",
    value: "silksong_autosplit_wasm",
  });
}

function variablesAllGlitches(
  variables: Record<string, string> | undefined,
): boolean {
  if (variables) {
    return Object.values(variables).some(
      (v) => v.includes("All Glitches") || v.includes("Fast"),
    );
  }
  return false;
}

// <PauseOnMainMenu>False</PauseOnMainMenu>
function hkPauseOnMainMenuNodes(
  pauseOnMainMenu: boolean | undefined,
  variables: Record<string, string> | undefined,
): Array<XmlNode> {
  let pauseOnMainMenuMut = pauseOnMainMenu;
  pauseOnMainMenuMut ??= !variablesAllGlitches(variables);

  return [textEl("PauseOnMainMenu", boolRepr(pauseOnMainMenuMut))];
}

// <Setting id="pause_on_file_select" type="bool">False</Setting>
function silksongPauseOnFileSelectNodes(
  pauseOnFileSelect: boolean | undefined,
  variables: Record<string, string> | undefined,
): Array<XmlNode> {
  let pauseOnFileSelectMut = pauseOnFileSelect;
  if (pauseOnFileSelectMut === undefined && variablesAllGlitches(variables)) {
    pauseOnFileSelectMut = false;
  }

  if (pauseOnFileSelectMut === undefined) {
    return [];
  }
  return [
    textEl("Setting", boolRepr(pauseOnFileSelectMut), {
      id: "pause_on_file_select",
      type: "bool",
    }),
  ];
}

function pickOverride(
  override: string | Array<string> | undefined,
  occurrence: number,
): string | undefined {
  return typeof override === "string" ? override : override?.[occurrence];
}

function parseSplitIds(
  splitIds: Array<string>,
  splitDefinitions: Map<string, SplitDefinition>,
  names: Config["names"],
  icons: Config["icons"],
): Array<ParsedSplitId> {
  const seen = new Map<string, number>();
  return splitIds.map((splitId) => {
    const { subsplit, autosplitId } = isAutosplitIdSubsplit(splitId);
    const definition = splitDefinitions.get(autosplitId) ?? {
      description: autosplitId,
      group: autosplitId,
      id: autosplitId,
      name: autosplitId,
      tooltip: autosplitId,
    };

    const occurrence = seen.get(autosplitId) ?? 0;
    seen.set(autosplitId, occurrence + 1);

    let name = definition.name;
    const nameTemplate = pickOverride(names?.[autosplitId], occurrence);
    if (nameTemplate) {
      name = nameTemplate.replaceAll("%s", definition.name);
    }
    const iconId =
      pickOverride(icons?.[autosplitId], occurrence) ?? autosplitId;

    return { autosplitId, iconId, name, subsplit };
  });
}

function parseSplitIdsV2(
  splits: Array<SplitV2>,
  splitDefinitions: Map<string, SplitDefinition>,
): Array<ParsedSplitId> {
  return splits.map((split) => {
    const { subsplit, autosplitId } = isAutosplitIdSubsplitV2(split);
    const definition = splitDefinitions.get(autosplitId) ?? {
      description: autosplitId,
      group: autosplitId,
      id: autosplitId,
      name: autosplitId,
      tooltip: autosplitId,
    };

    let name = definition.name;
    if (split.name) {
      name = split.name.replaceAll("%s", definition.name);
    }

    return { autosplitId, iconId: split.icon ?? autosplitId, name, subsplit };
  });
}

export async function createSplitsXml(
  config: Config,
  game: Game,
  includeIcons: boolean,
): Promise<string> {
  const {
    ordered = true,
    endTriggeringAutosplit = true,
    endingSplit,
    categoryName,
    gameName,
    names,
    icons,
    offset,
  } = config;

  // for silksong, first autosplit is start trigger
  const splitIds =
    game === "silksong" ? config.splitIds.slice(1) : config.splitIds;
  const autosplitIds = config.splitIds;

  const { parseSplitsDefinitions, getIconURLs } = splitsFunctions(game);

  const splitDefinitions = parseSplitsDefinitions();
  const allIconURLs = getIconURLs();
  const iconURLsToFetch = new Set<string>();
  const liveSplitIconData = new Map<string, string>();

  const parsedSplitIds = parseSplitIds(
    splitIds,
    splitDefinitions,
    names,
    icons,
  );

  if (includeIcons) {
    for (const { iconId } of parsedSplitIds) {
      const url = allIconURLs.get(iconId);
      if (url) {
        iconURLsToFetch.add(url);
      }
    }
    if (!endTriggeringAutosplit && endingSplit?.icon) {
      const url = allIconURLs.get(endingSplit.icon);
      if (url) {
        iconURLsToFetch.add(url);
      }
    }

    await Promise.all(
      [...iconURLsToFetch].map(async (url) => {
        try {
          const iconData = await createLiveSplitIconData(url);
          liveSplitIconData.set(url, iconData);
        } catch (e) {
          console.error(`Failed to create icon data for ${url}`);
          console.error(e);
        }
      }),
    );
  }

  const segments = parsedSplitIds.map(({ subsplit, name, iconId }) => {
    const iconURL = allIconURLs.get(iconId);
    let icon = "";
    if (iconURL) {
      icon = liveSplitIconData.get(iconURL) ?? "";
    }
    const namePrefix = subsplit ? "-" : "";
    return getSegmentNode(`${namePrefix}${name}`, icon);
  });

  if (!endTriggeringAutosplit) {
    const endingSplitName = endingSplit?.name ?? categoryName;
    let icon = "";
    if (endingSplit?.icon) {
      const url = allIconURLs.get(endingSplit.icon);
      if (url) {
        icon = liveSplitIconData.get(url) ?? "";
      }
    }
    segments.push(getSegmentNode(endingSplitName, icon));
  }

  const autosplits = autosplitIds.map((splitId) => {
    const { autosplitId } = isAutosplitIdSubsplit(splitId);
    return textEl("Split", autosplitId);
  });

  const silksongAutosplits = autosplitIds.map((splitId) => {
    const { autosplitId } = isAutosplitIdSubsplit(splitId);
    return el("Setting", [], { type: "string", value: autosplitId });
  });

  let autosplitterSettings: Array<XmlNode>;
  switch (game) {
    case "hollowknight":
      autosplitterSettings = [
        textEl("Ordered", boolRepr(ordered)),
        textEl("AutosplitEndRuns", boolRepr(endTriggeringAutosplit)),
        textEl("AutosplitStartRuns", config.startTriggeringAutosplit ?? ""),
        ...hkPauseOnMainMenuNodes(
          config.pauseOnMainMenu ?? config.pauseOnFileSelect,
          config.variables,
        ),
        el("Splits", autosplits),
      ];
      break;
    // silksong: splitsFunctions() above already rejects unknown games
    default: {
      autosplitterSettings = [
        textEl("Version", "1.0"),
        el("CustomSettings", [
          silksongScriptNameNode(),
          ...silksongPauseOnFileSelectNodes(
            config.pauseOnFileSelect,
            config.variables,
          ),
          el("Setting", silksongAutosplits, { id: "splits", type: "list" }),
        ]),
      ];
      break;
    }
  }

  const run = el(
    "Run",
    [
      textEl("GameIcon", ""),
      textEl("GameName", gameName),
      textEl("CategoryName", categoryName),
      getMetadataNode(config),
      textEl("Offset", offset ?? DEFAULT_OFFSET),
      textEl("AttemptCount", "0"),
      textEl("AttemptHistory", ""),
      el("Segments", segments),
      el("AutoSplitterSettings", autosplitterSettings),
    ],
    { version: "1.7.0" },
  );

  return serializeXml(run);
}

export async function createSplitsXmlV2(
  config: ConfigV2,
  game: Game,
  includeIcons: boolean,
): Promise<string> {
  const {
    ordered = true,
    endTriggeringAutosplit = true,
    endingSplit,
    categoryName,
    gameName,
    offset,
  } = config;

  // for silksong, first autosplit is start trigger
  const segmentSplits =
    game === "silksong" ? config.splits.slice(1) : config.splits;
  const autosplitIds = config.splits;

  const { parseSplitsDefinitions, getIconURLs } = splitsFunctions(game);

  const splitDefinitions = parseSplitsDefinitions();
  const allIconURLs = getIconURLs();
  const iconURLsToFetch = new Set<string>();
  const liveSplitIconData = new Map<string, string>();

  const parsedSplits = parseSplitIdsV2(segmentSplits, splitDefinitions);

  if (includeIcons) {
    for (const { iconId } of parsedSplits) {
      const url = allIconURLs.get(iconId);
      if (url) {
        iconURLsToFetch.add(url);
      }
    }
    if (!endTriggeringAutosplit && endingSplit?.icon) {
      const url = allIconURLs.get(endingSplit.icon);
      if (url) {
        iconURLsToFetch.add(url);
      }
    }

    await Promise.all(
      [...iconURLsToFetch].map(async (url) => {
        try {
          const iconData = await createLiveSplitIconData(url);
          liveSplitIconData.set(url, iconData);
        } catch (e) {
          console.error(`Failed to create icon data for ${url}`);
          console.error(e);
        }
      }),
    );
  }

  const segments = parsedSplits.map(({ subsplit, name, iconId }) => {
    const iconURL = allIconURLs.get(iconId);
    let icon = "";
    if (iconURL) {
      icon = liveSplitIconData.get(iconURL) ?? "";
    }
    const namePrefix = subsplit ? "-" : "";
    return getSegmentNode(`${namePrefix}${name}`, icon);
  });

  if (!endTriggeringAutosplit) {
    const endingSplitName = endingSplit?.name ?? categoryName;
    let icon = "";
    if (endingSplit?.icon) {
      const url = allIconURLs.get(endingSplit.icon);
      if (url) {
        icon = liveSplitIconData.get(url) ?? "";
      }
    }
    segments.push(getSegmentNode(endingSplitName, icon));
  }

  const autosplits = autosplitIds.map((splitId) => {
    const { autosplitId } = isAutosplitIdSubsplitV2(splitId);
    return textEl("Split", autosplitId);
  });

  const silksongAutosplits = autosplitIds.map((splitId) => {
    const { autosplitId } = isAutosplitIdSubsplitV2(splitId);
    return el("Setting", [], { type: "string", value: autosplitId });
  });

  let autosplitterSettings: Array<XmlNode>;
  switch (game) {
    case "hollowknight":
      autosplitterSettings = [
        textEl("Ordered", boolRepr(ordered)),
        textEl("AutosplitEndRuns", boolRepr(endTriggeringAutosplit)),
        textEl("AutosplitStartRuns", config.startTriggeringAutosplit ?? ""),
        ...hkPauseOnMainMenuNodes(
          config.pauseOnMainMenu ?? config.pauseOnFileSelect,
          config.variables,
        ),
        el("Splits", autosplits),
      ];
      break;
    case "silksong": {
      autosplitterSettings = [
        textEl("Version", "1.0"),
        el("CustomSettings", [
          silksongScriptNameNode(),
          ...silksongPauseOnFileSelectNodes(
            config.pauseOnFileSelect,
            config.variables,
          ),
          el("Setting", silksongAutosplits, { id: "splits", type: "list" }),
        ]),
      ];
      break;
    }
    default:
      throw new Error(`Invalid game ${game}`);
  }

  const run = el(
    "Run",
    [
      textEl("GameIcon", ""),
      textEl("GameName", gameName),
      textEl("CategoryName", categoryName),
      getMetadataNode(config),
      textEl("Offset", offset ?? DEFAULT_OFFSET),
      textEl("AttemptCount", "0"),
      textEl("AttemptHistory", ""),
      el("Segments", segments),
      el("AutoSplitterSettings", autosplitterSettings),
    ],
    { version: "1.7.0" },
  );

  return serializeXml(run);
}

function transformNameOverrideForImport(
  nameOverride: string,
  splitDefinition?: SplitDefinition,
): string {
  if (nameOverride === "") {
    return "%s";
  }
  if (splitDefinition?.name && nameOverride.includes(splitDefinition?.name)) {
    return nameOverride.replace(new RegExp(splitDefinition.name, "gu"), "%s");
  }
  return nameOverride;
}

function computeNameOverrides(
  uniqueAutosplitIds: Set<string>,
  parsedSplitIds: Array<ParsedSplitId>,
  splitDefinitions: Map<string, SplitDefinition>,
): Record<string, string | Array<string>> | undefined {
  let hasNameOverrides = false;
  const nameOverrides: Record<string, string | Array<string>> = {};
  for (const uniqueAutosplitId of uniqueAutosplitIds) {
    const splitNames = parsedSplitIds
      .filter(({ autosplitId }) => autosplitId === uniqueAutosplitId)
      .map(({ name }) => name);
    const splitDefinition = splitDefinitions.get(uniqueAutosplitId);
    if (
      splitDefinition &&
      splitNames.every(
        (aName) => aName === "" || aName === splitDefinition.name,
      )
    ) {
      // do nothing
    } else if (splitNames.length === 1) {
      nameOverrides[uniqueAutosplitId] = transformNameOverrideForImport(
        splitNames[0],
        splitDefinition,
      );
      hasNameOverrides = true;
    } else {
      const splitNameOverrides = [...splitNames];
      for (const [index, splitNameOverride] of splitNameOverrides.entries()) {
        splitNameOverrides[index] = transformNameOverrideForImport(
          splitNameOverride,
          splitDefinition,
        );
      }

      nameOverrides[uniqueAutosplitId] = splitNameOverrides;
      hasNameOverrides = true;
    }
  }
  return hasNameOverrides ? nameOverrides : undefined;
}

function parseHKAutoSplitterSettings(
  autoSplitterSettings: Element,
): ParsedHKAutoSplitterSettings {
  const xmlDocSplits = autoSplitterSettings.getElementsByTagName("Splits")[0];
  const xmlDocCustomSettings =
    autoSplitterSettings.getElementsByTagName("CustomSettings")[0];
  if (xmlDocSplits) {
    // Default autosplitter
    const endTriggeringAutosplit = boolParse(
      getTextContentByTagName(autoSplitterSettings, "AutosplitEndRuns"),
    );
    const ordered = boolParse(
      getTextContentByTagName(autoSplitterSettings, "Ordered"),
    );
    const autoStart = getTextContentByTagName(
      autoSplitterSettings,
      "AutosplitStartRuns",
    );
    const pauseOnMainMenu = boolParseStrict(
      getTextContentByTagName(autoSplitterSettings, "PauseOnMainMenu"),
    );
    // autosplitIds vs splitIds: autosplitIds do not contain "-" for subsplits, splitIds can
    const autosplitIds: Array<string> = [];
    for (const c of xmlDocSplits.childNodes) {
      if (c.nodeName === "Split") {
        const autosplitId = getTextContent(c);
        autosplitIds.push(autosplitId);
      }
    }
    return {
      autosplitIds,
      endTriggeringAutosplit,
      ordered,
      pauseOnMainMenu,
      startTriggeringAutosplit: autoStart.length > 0 ? autoStart : undefined,
    };
  }
  if (xmlDocCustomSettings) {
    // WASM autosplitter
    const xmlDocSettings = xmlDocCustomSettings.getElementsByTagName("Setting");
    const autostartsplitIds: Array<string> = [];
    for (const xmlDocSetting of xmlDocSettings) {
      if (xmlDocSetting.getAttribute("id") === "splits") {
        const xmlDocSplitsSettings =
          xmlDocSetting.getElementsByTagName("Setting");
        for (const xmlDocSplitsSetting of xmlDocSplitsSettings) {
          autostartsplitIds.push(
            xmlDocSplitsSetting.getAttribute("value") || "",
          );
        }
      }
    }
    const autostartId = autostartsplitIds[0];
    const xmlDocPauseOnMainMenu = findByAttr(
      xmlDocCustomSettings,
      "id",
      "pause_on_main_menu",
    );
    let pauseOnMainMenu: boolean | undefined;
    if (xmlDocPauseOnMainMenu) {
      pauseOnMainMenu = boolParseStrict(getTextContent(xmlDocPauseOnMainMenu));
    }
    return {
      autosplitIds: autostartsplitIds.slice(1),
      endTriggeringAutosplit: true,
      ordered: true,
      pauseOnMainMenu,
      startTriggeringAutosplit:
        autostartId === "LegacyStart" ? undefined : autostartId,
    };
  }
  throw new Error(
    "Failed to import splits: missing AutoSplitterSettings Splits",
  );
}

function parseSSAutoSplitterSettings(
  autoSplitterSettings: Element,
): ParsedSSAutosplitterSettings {
  const xmlDocCustomSettings =
    autoSplitterSettings.getElementsByTagName("CustomSettings")[0];
  const xmlDocSplits = findByAttr(xmlDocCustomSettings, "id", "splits");
  if (!xmlDocSplits) {
    throw new Error("Failed to import splits: missing splits");
  }
  const autosplitIds: Array<string> = [];
  const xmlDocSettings = xmlDocSplits.getElementsByTagName("Setting");
  for (const xmlDocSetting of xmlDocSettings) {
    const autosplitId = xmlDocSetting.getAttribute("value") ?? "ManualSplit";
    autosplitIds.push(autosplitId);
  }
  const xmlDocPauseOnFileSelect = findByAttr(
    xmlDocCustomSettings,
    "id",
    "pause_on_file_select",
  );
  let pauseOnFileSelect: boolean | undefined;
  if (xmlDocPauseOnFileSelect) {
    pauseOnFileSelect = boolParseStrict(
      getTextContent(xmlDocPauseOnFileSelect),
    );
  }
  return { autosplitIds, pauseOnFileSelect };
}

function parseVariables(xmlDoc: Document): Record<string, string> | undefined {
  const nodes = xmlDoc
    .getElementsByTagName("Variables")[0]
    ?.getElementsByTagName("Variable");
  if (!nodes) {
    return undefined;
  }
  const vars: Record<string, string> = {};
  for (const node of nodes) {
    const name = node.getAttribute("name");
    if (name) {
      vars[name] = getTextContent(node);
    }
  }
  return Object.keys(vars).length > 0 ? vars : undefined;
}

function parseCustomVariables(
  xmlDoc: Document,
): Record<string, string> | undefined {
  const nodes = xmlDoc
    .getElementsByTagName("CustomVariables")[0]
    ?.getElementsByTagName("Variable");
  if (!nodes) {
    return undefined;
  }
  const vars: Record<string, string> = {};
  for (const node of nodes) {
    const name = node.getAttribute("name");
    if (name) {
      vars[name] = getTextContent(node);
    }
  }
  return Object.keys(vars).length > 0 ? vars : undefined;
}

function findAutoSplitterSettings(xmlDoc: Document): Element {
  const direct = xmlDoc.getElementsByTagName("AutoSplitterSettings")[0];
  if (direct) {
    return direct;
  }
  const components =
    xmlDoc
      .getElementsByTagName("Components")[0]
      ?.getElementsByTagName("Component") ?? [];
  for (const c of components) {
    if (
      getTextContentByTagName(c, "Path") ===
      "LiveSplit.AutoSplittingRuntime.dll"
    ) {
      const settings = c.getElementsByTagName("Settings")[0];
      if (settings) {
        return settings;
      }
    }
  }
  throw new Error("Failed to import splits: missing AutoSplitterSettings");
}

// segmentOffset = 1 for silksong (start trigger has no segment)
function applySegmentNames(
  segments: ArrayLike<Element>,
  parsed: Array<ParsedSplitId>,
  segmentOffset: number,
): string {
  const count = parsed.length - segmentOffset;
  let endName = "";
  for (let i = 0; i < segments.length; i++) {
    const raw = getTextContentByTagName(segments[i], "Name");
    if (i < count) {
      const target = parsed[i + segmentOffset];
      target.subsplit = raw.startsWith("-");
      target.name = target.subsplit ? raw.slice(1) : raw;
    } else if (i === count) {
      // endingSplit cannot be a subsplit
      endName = raw;
    }
  }
  return endName;
}

type CommonImportFields = Pick<
  Config,
  | "categoryName"
  | "gameName"
  | "splitIds"
  | "names"
  | "endingSplit"
  | "variables"
  | "customVariables"
>;

interface ImportSpec<S extends CommonParsedAutoSplitterSettings> {
  buildConfig: (common: CommonImportFields, settings: S) => Config;
  defaultCategoryName: string;
  defaultGameName: string;
  game: Game;
  parseSettings: (settings: Element) => S;
  // 1 when the first autosplit is a start trigger with no segment of its own
  segmentOffset: number;
}

function importSplitsXmlCommon<S extends CommonParsedAutoSplitterSettings>(
  str: string,
  spec: ImportSpec<S>,
): Config {
  const xmlDoc = new DOMParser().parseFromString(str, "text/xml");
  const gameName =
    getTextContentByTagName(xmlDoc, "GameName") || spec.defaultGameName;
  const categoryName =
    getTextContentByTagName(xmlDoc, "CategoryName") || spec.defaultCategoryName;
  const offset = getTextContentByTagName(xmlDoc, "Offset");
  const variables = parseVariables(xmlDoc);
  const customVariables = parseCustomVariables(xmlDoc);
  const settings = spec.parseSettings(findAutoSplitterSettings(xmlDoc));

  // autosplitIds vs splitIds: autosplitIds do not contain "-" for subsplits, splitIds can
  const parsedSplitIds: Array<ParsedSplitId> = settings.autosplitIds.map(
    (autosplitId) => ({ autosplitId, iconId: "", name: "", subsplit: false }),
  );
  const segments =
    xmlDoc
      .getElementsByTagName("Segments")[0]
      ?.getElementsByTagName("Segment") ?? [];
  const endName = applySegmentNames(
    segments,
    parsedSplitIds,
    spec.segmentOffset,
  );

  const splitIds = parsedSplitIds.map(({ autosplitId, subsplit }) =>
    subsplit ? `-${autosplitId}` : autosplitId,
  );
  const names = computeNameOverrides(
    new Set(parsedSplitIds.map(({ autosplitId }) => autosplitId)),
    parsedSplitIds,
    splitsFunctions(spec.game).parseSplitsDefinitions(),
  );

  const config = spec.buildConfig(
    {
      categoryName,
      customVariables,
      endingSplit: endName.length > 0 ? { name: endName } : undefined,
      gameName,
      names,
      splitIds,
      variables,
    },
    settings,
  );
  return offset && offset !== DEFAULT_OFFSET ? { offset, ...config } : config;
}

function importHKSplitsXml(str: string): Config {
  return importSplitsXmlCommon<ParsedHKAutoSplitterSettings>(str, {
    // biome-ignore assist/source/useSortedKeys: import should produce a user-friendly ordering
    buildConfig: (c: CommonImportFields, s: ParsedHKAutoSplitterSettings) => ({
      categoryName: c.categoryName,
      startTriggeringAutosplit: s.startTriggeringAutosplit,
      splitIds: c.splitIds,
      names: c.names,
      endTriggeringAutosplit: s.endTriggeringAutosplit,
      endingSplit: c.endingSplit,
      gameName: c.gameName,
      variables: c.variables,
      customVariables: c.customVariables,
      pauseOnMainMenu: s.pauseOnMainMenu,
    }),
    defaultCategoryName: "",
    defaultGameName: "Hollow Knight",
    game: "hollowknight",
    parseSettings: (element: Element): ParsedHKAutoSplitterSettings => {
      const settings = parseHKAutoSplitterSettings(element);
      if (!settings.ordered) {
        throw new Error(
          "Failed to import splits: Ordered must be True to import",
        );
      }
      return settings;
    },
    segmentOffset: 0,
  });
}

function importSSSplitsXml(str: string): Config {
  return importSplitsXmlCommon<ParsedSSAutosplitterSettings>(str, {
    // biome-ignore assist/source/useSortedKeys: import should produce a user-friendly ordering
    buildConfig: (c: CommonImportFields, s: ParsedSSAutosplitterSettings) => ({
      categoryName: c.categoryName,
      splitIds: c.splitIds,
      names: c.names,
      endingSplit: c.endingSplit,
      gameName: c.gameName,
      variables: c.variables,
      customVariables: c.customVariables,
      pauseOnFileSelect: s.pauseOnFileSelect,
    }),
    defaultCategoryName: "Any%",
    defaultGameName: "Hollow Knight: Silksong",
    game: "silksong",
    parseSettings: parseSSAutoSplitterSettings,
    segmentOffset: 1,
  });
}

export function importSplitsXml(str: string, game: Game): Config {
  switch (game) {
    case "hollowknight":
      return importHKSplitsXml(str);
    case "silksong":
      return importSSSplitsXml(str);
    default:
      throw new Error(`invalid game ${game}`);
  }
}

export async function createILPack(
  config: Config | null,
  game: Game,
  includeIcons: boolean,
): Promise<{
  output: Array<string>;
  outputNames: Array<string>;
  zipName: string;
}> {
  if (!config) {
    throw new Error("Invalid app state, splitConfig missing");
  }
  const outputLss = [];
  const outputNames = [];

  const configTemplate: Config = {
    categoryName: `${config.categoryName} ILs`,
    customVariables: config.customVariables,
    endTriggeringAutosplit: true,
    gameName: config.gameName,
    // a copy, so the EndingSplit name added below stays out of the caller's config
    names: config.names && { ...config.names },
    pauseOnFileSelect: config.pauseOnFileSelect,
    pauseOnMainMenu: config.pauseOnMainMenu,
    splitIds: [],
    variables: config.variables,
  };
  if (game === "hollowknight") {
    // the first IL starts the same way as the full run
    configTemplate.startTriggeringAutosplit = config.startTriggeringAutosplit;
  }

  // when time ends on credits, every split is followed by one more segment
  const addEndingSplit =
    game === "hollowknight" && !config.endTriggeringAutosplit;
  for (let i = 0; i < config.splitIds.length; i++) {
    const currentSplit = config.splitIds[i];
    configTemplate.splitIds.push(currentSplit);

    if (currentSplit[0] === "-") {
      continue;
    }

    if (game === "silksong") {
      configTemplate.splitIds.unshift(
        configTemplate.startTriggeringAutosplit ?? "StartNewGame",
      );
    }
    if (!(game === "silksong" && i === 0)) {
      outputLss.push(
        createSplitsXml(structuredClone(configTemplate), game, includeIcons),
      );
      outputNames.push(currentSplit);
    }

    // set up for next iteration
    configTemplate.splitIds = [];
    configTemplate.startTriggeringAutosplit = config.splitIds[i];
  }

  if (addEndingSplit) {
    configTemplate.splitIds.push("EndingSplit");
    configTemplate.names ??= {};
    configTemplate.names.EndingSplit = config.endingSplit?.name ?? "End";

    outputLss.push(
      createSplitsXml(structuredClone(configTemplate), game, includeIcons),
    );
    outputNames.push("EndingSplit");
  }

  const output = await Promise.all(outputLss);

  for (let i = 0; i < outputNames.length; i++) {
    const formattedCount = String(i).padStart(3, "0");
    outputNames[i] = `${formattedCount}_${outputNames[i]}.lss`;
  }

  const splitName = buildSplitsFileName(config);
  const zipName = `${splitName}_il_pack.zip`;

  return { output, outputNames, zipName };
}
