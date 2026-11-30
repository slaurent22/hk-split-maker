import type { Element } from "@xmldom/xmldom";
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
  CdataStore,
  el,
  findByAttr,
  getTextContent,
  getTextContentByTagName,
  serializeXml,
  textEl,
} from "./xml";

export interface Config {
  categoryName: string;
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

interface ParsedHKAutoSplitterSettings {
  // autosplitIds vs splitIds: autosplitIds do not contain "-" for subsplits, splitIds can
  autosplitIds: Array<string>;
  endTriggeringAutosplit: boolean;
  ordered?: boolean;
  pauseOnMainMenu: boolean | undefined;
  startTriggeringAutosplit?: string;
}

interface ParsedSSAutosplitterSettings {
  autosplitIds: Array<string>;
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

function getSegmentNode(
  name: string,
  cdata: CdataStore,
  iconData?: string,
): XmlNode {
  const iconNode = iconData
    ? textEl("Icon", cdata.add(iconData))
    : textEl("Icon", "");
  return el("Segment", [
    textEl("Name", name),
    iconNode,
    el("SplitTimes", [el("SplitTime", [], { name: "Personal Best" })]),
    textEl("BestSegmentTime", ""),
    textEl("SegmentHistory", ""),
  ]);
}

function getVariableNode(name: string, value: string): XmlNode {
  return textEl("Variable", value, { name });
}

function getVariablesNode(config: Config): XmlNode {
  const variableNodes: Array<XmlNode> = [];

  if (config.variables) {
    for (const [key, value] of Object.entries(config.variables)) {
      variableNodes.push(getVariableNode(key, value));
    }
  }

  return el("Variables", variableNodes);
}

function getMetadataNode(config: Config): XmlNode {
  const platformAttrs = { usesEmulator: boolRepr(false) };
  const platformNode = config.variables?.platform
    ? textEl("Platform", config.variables.platform, platformAttrs)
    : el("Platform", [], platformAttrs);

  return el("Metadata", [
    el("Run", [], { id: "" }),
    platformNode,
    getVariablesNode(config),
  ]);
}

function isAutosplitIdSubsplit(autosplitId: string): {
  subsplit: boolean;
  autosplitId: string;
} {
  const subSplitMatch = SUB_SPLIT_RE.exec(autosplitId);
  if (subSplitMatch) {
    if (!subSplitMatch.groups) {
      throw new Error(`Failed to parse name out of "${autosplitId}"`);
    }
    return { autosplitId: subSplitMatch.groups.name, subsplit: true };
  }
  return { autosplitId, subsplit: false };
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

  const splitIdCount = new Map<string, number>();
  const parsedSplitIds: Array<ParsedSplitId> = splitIds.map((splitId) => {
    let name = "";

    const { subsplit, autosplitId } = isAutosplitIdSubsplit(splitId);

    const splitDefinition = splitDefinitions.get(autosplitId);
    if (!splitDefinition) {
      throw new Error(
        `Failed to find a definition for split id ${autosplitId}`,
      );
    }

    if (!splitIdCount.has(autosplitId)) {
      splitIdCount.set(autosplitId, 0);
    }
    const currentSplitIdCount = splitIdCount.get(autosplitId) as number;

    const nameOverride = names?.[autosplitId];
    if (nameOverride) {
      let nameTemplate: string;
      if (typeof nameOverride === "string") {
        nameTemplate = nameOverride;
      } else {
        nameTemplate = nameOverride[currentSplitIdCount];
      }
      if (nameTemplate) {
        name = nameTemplate.replace(/%s/gu, splitDefinition.name);
      }
    }

    if (!name) {
      name = splitDefinition.name;
    }

    let iconId = autosplitId;
    const iconOverride = icons?.[autosplitId];
    if (typeof iconOverride === "string") {
      iconId = iconOverride;
    } else if (iconOverride?.length) {
      iconId = iconOverride[currentSplitIdCount];
    }

    splitIdCount.set(autosplitId, 1 + currentSplitIdCount);
    return {
      autosplitId,
      iconId,
      name,
      subsplit,
    };
  });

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

  const cdata = new CdataStore();

  const segments = parsedSplitIds.map(({ subsplit, name, iconId }) => {
    const iconURL = allIconURLs.get(iconId);
    let icon = "";
    if (iconURL) {
      icon = liveSplitIconData.get(iconURL) ?? "";
    }
    const namePrefix = subsplit ? "-" : "";
    return getSegmentNode(`${namePrefix}${name}`, cdata, icon);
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
    segments.push(getSegmentNode(endingSplitName, cdata, icon));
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

  return serializeXml(run, cdata);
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
    const autoStart =
      getTextContentByTagName(autoSplitterSettings, "AutosplitStartRuns") ?? "";
    const pauseOnMainMenu = boolParseStrict(
      getTextContentByTagName(autoSplitterSettings, "PauseOnMainMenu"),
    );
    // autosplitIds vs splitIds: autosplitIds do not contain "-" for subsplits, splitIds can
    const autosplitIds: Array<string> = [];
    for (const c of xmlDocSplits.childNodes) {
      if (c.nodeName === "Split") {
        const autosplitId = getTextContent(c) ?? "";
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

function importHKSplitsXml(str: string): Config {
  // xml parse
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(str, "text/xml");
  // GameName, CategoryName -> gameName, categoryName
  const gameName =
    getTextContentByTagName(xmlDoc, "GameName") ?? "Hollow Knight";
  const categoryName = getTextContentByTagName(xmlDoc, "CategoryName") ?? "";
  const offset = getTextContentByTagName(xmlDoc, "Offset");
  // Metadata Variables -> variables
  const xmlDocVariables0 = xmlDoc.getElementsByTagName("Variables")[0];
  const xmlDocVariables = xmlDocVariables0?.getElementsByTagName("Variable");
  const potentialVariables: Record<string, string> = {};
  let hasVariables = false;
  if (xmlDocVariables && xmlDocVariables.length > 0) {
    for (const xmlDocVariable of xmlDocVariables) {
      const variableName = xmlDocVariable.getAttribute("name");
      if (variableName) {
        potentialVariables[variableName] = getTextContent(xmlDocVariable) ?? "";
        hasVariables = true;
      }
    }
  }
  // AutoSplitterSettings -> startTriggeringAutosplit, splitIds, endTriggeringAutosplit
  let autoSplitterSettings = xmlDoc.getElementsByTagName(
    "AutoSplitterSettings",
  )[0];
  if (!autoSplitterSettings) {
    const xmlDocComponents0 = xmlDoc.getElementsByTagName("Components")[0];
    const xmlDocComponents =
      xmlDocComponents0?.getElementsByTagName("Component") || [];
    for (const xmlDocComponent of xmlDocComponents) {
      const path = getTextContentByTagName(xmlDocComponent, "Path");
      if (path === "LiveSplit.AutoSplittingRuntime.dll") {
        autoSplitterSettings =
          xmlDocComponent.getElementsByTagName("Settings")[0];
        break;
      }
    }
    if (!autoSplitterSettings) {
      throw new Error("Failed to import splits: missing AutoSplitterSettings");
    }
  }
  const {
    ordered,
    startTriggeringAutosplit,
    autosplitIds,
    endTriggeringAutosplit,
    pauseOnMainMenu,
  } = parseHKAutoSplitterSettings(autoSplitterSettings);
  if (!ordered) {
    throw new Error("Failed to import splits: Ordered must be True to import");
  }
  // autosplitIds vs splitIds: autosplitIds do not contain "-" for subsplits, splitIds can
  const parsedSplitIds: Array<ParsedSplitId> = autosplitIds.map(
    (autosplitId) => ({
      autosplitId,
      iconId: "",
      name: "",
      subsplit: false,
    }),
  );
  // Segments Segment Name -> names, endingSplit name
  const xmlDocSegments0 = xmlDoc.getElementsByTagName("Segments")[0];
  const segments = xmlDocSegments0?.getElementsByTagName("Segment") || [];
  // subsplitNames vs names: names do not contain "-" for subsplits, subsplitNames can
  let endName = "";
  for (let i = 0; i < segments.length; i++) {
    const subsegmentName = getTextContentByTagName(segments[i], "Name") ?? "";
    if (i < parsedSplitIds.length) {
      if (subsegmentName.startsWith("-")) {
        parsedSplitIds[i].subsplit = true;
        parsedSplitIds[i].name = subsegmentName.slice(1);
      } else {
        parsedSplitIds[i].subsplit = false;
        parsedSplitIds[i].name = subsegmentName;
      }
    } else if (i === parsedSplitIds.length) {
      // endingSplit cannot be a subsplit
      endName = subsegmentName;
    }
  }
  // Deal with "-" subsplit markers
  const splitIds: Array<string> = parsedSplitIds.map(
    ({ autosplitId, subsplit }) => {
      const namePrefix = subsplit ? "-" : "";
      return `${namePrefix}${autosplitId}`;
    },
  );
  const uniqueAutosplitIds: Set<string> = new Set(
    parsedSplitIds.map(({ autosplitId }) => autosplitId),
  );
  const { parseSplitsDefinitions } = splitsFunctions("hollowknight");
  const splitDefinitions = parseSplitsDefinitions();
  const names = computeNameOverrides(
    uniqueAutosplitIds,
    parsedSplitIds,
    splitDefinitions,
  );
  // biome-ignore assist/source/useSortedKeys: import should produce a user-friendly ordering
  let config: Config = {
    categoryName,
    startTriggeringAutosplit,
    splitIds,
    names,
    endTriggeringAutosplit,
    endingSplit: endName.length > 0 ? { name: endName } : undefined,
    gameName,
    variables: hasVariables ? potentialVariables : undefined,
    pauseOnMainMenu,
  };
  if (offset && offset !== DEFAULT_OFFSET) {
    config = { offset, ...config };
  }
  return config;
}

function importSSSplitsXml(str: string): Config {
  // xml parse
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(str, "text/xml");
  // GameName, CategoryName -> gameName, categoryName
  const gameName =
    getTextContentByTagName(xmlDoc, "GameName") || "Hollow Knight: Silksong";
  const categoryName =
    getTextContentByTagName(xmlDoc, "CategoryName") || "Any%";
  const offset = getTextContentByTagName(xmlDoc, "Offset") || DEFAULT_OFFSET;
  // Metadata Variables -> variables
  const xmlDocVariables0 = xmlDoc.getElementsByTagName("Variables")[0];
  const xmlDocVariables = xmlDocVariables0?.getElementsByTagName("Variable");
  const potentialVariables: Record<string, string> = {};
  let hasVariables = false;
  if (xmlDocVariables && xmlDocVariables.length > 0) {
    for (const xmlDocVariable of xmlDocVariables) {
      const variableName = xmlDocVariable.getAttribute("name");
      if (variableName) {
        potentialVariables[variableName] = getTextContent(xmlDocVariable) || "";
        hasVariables = true;
      }
    }
  }
  let autoSplitterSettings = xmlDoc.getElementsByTagName(
    "AutoSplitterSettings",
  )[0];
  if (!autoSplitterSettings) {
    const xmlDocComponents0 = xmlDoc.getElementsByTagName("Components")[0];
    const xmlDocComponents =
      xmlDocComponents0?.getElementsByTagName("Component") || [];
    for (const xmlDocComponent of xmlDocComponents) {
      const path = getTextContentByTagName(xmlDocComponent, "Path");
      if (path === "LiveSplit.AutoSplittingRuntime.dll") {
        autoSplitterSettings =
          xmlDocComponent.getElementsByTagName("Settings")[0];
        break;
      }
    }
    if (!autoSplitterSettings) {
      throw new Error("Failed to import splits: missing AutoSplitterSettings");
    }
  }
  const { autosplitIds, pauseOnFileSelect } =
    parseSSAutoSplitterSettings(autoSplitterSettings);
  // autosplitIds vs splitIds: autosplitIds do not contain "-" for subsplits, splitIds can
  const parsedSplitIds: Array<ParsedSplitId> = autosplitIds.map(
    (autosplitId) => ({
      autosplitId,
      iconId: "",
      name: "",
      subsplit: false,
    }),
  );
  // Segments Segment Name -> names, endingSplit name
  const xmlDocSegments0 = xmlDoc.getElementsByTagName("Segments")[0];
  const segments = xmlDocSegments0?.getElementsByTagName("Segment") || [];
  // subsplitNames vs names: names do not contain "-" for subsplits, subsplitNames can
  let endName = "";
  for (let i = 0; i < segments.length; i++) {
    const subsegmentName = getTextContentByTagName(segments[i], "Name") || "";
    if (i < parsedSplitIds.length) {
      // segments are offset by one because start trigger is in list
      if (subsegmentName.startsWith("-")) {
        parsedSplitIds[i + 1].subsplit = true;
        parsedSplitIds[i + 1].name = subsegmentName.slice(1);
      } else {
        parsedSplitIds[i + 1].subsplit = false;
        parsedSplitIds[i + 1].name = subsegmentName;
      }
    } else if (i === parsedSplitIds.length) {
      // endingSplit cannot be a subsplit
      endName = subsegmentName;
    }
  }
  // Deal with "-" subsplit markers
  const splitIds: Array<string> = parsedSplitIds.map(
    ({ autosplitId, subsplit }) => {
      const namePrefix = subsplit ? "-" : "";
      return `${namePrefix}${autosplitId}`;
    },
  );
  const uniqueAutosplitIds: Set<string> = new Set(
    parsedSplitIds.map(({ autosplitId }) => autosplitId),
  );
  const { parseSplitsDefinitions } = splitsFunctions("silksong");
  const splitDefinitions = parseSplitsDefinitions();
  const names = computeNameOverrides(
    uniqueAutosplitIds,
    parsedSplitIds,
    splitDefinitions,
  );
  // biome-ignore assist/source/useSortedKeys: import should produce a user-friendly ordering
  let config: Config = {
    categoryName,
    splitIds,
    names,
    endingSplit: endName.length > 0 ? { name: endName } : undefined,
    gameName,
    variables: hasVariables ? potentialVariables : undefined,
    pauseOnFileSelect,
  };
  if (offset && offset !== DEFAULT_OFFSET) {
    config = { offset, ...config };
  }
  return config;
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

  if (output.length !== outputNames.length) {
    throw new Error("output and output_names have different lengths");
  }

  const splitName = buildSplitsFileName(config);
  const zipName = `${splitName}_il_pack.zip`;

  return { output, outputNames, zipName };
}
