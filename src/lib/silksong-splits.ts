import splits from "../asset/silksong/splits.json";
import type { SplitDefinition } from "./splits-shared";

export const DESCRIPTION_NAME_REGEXP = /(?<name>.+)\s+\((?<qualifier>.+)\)/u;

let splitDefinitions: Map<string, SplitDefinition> | null = null;

function getNameAndGroup({
  description,
  id,
}: Pick<SplitDefinition, "description" | "id">): [string, string] {
  const match = DESCRIPTION_NAME_REGEXP.exec(description);
  let name = description;
  let qualifier = "Other";

  if (match?.groups) {
    ({ name, qualifier } = match.groups);
  }
  // biome-ignore lint/style/useDefaultSwitchClause: intentional passthrough
  switch (qualifier) {
    case "Flea":
      if (name.startsWith("Rescued")) {
        return [name.slice("Rescued ".length), qualifier];
      }
      break;
    case "Bellway":
      return [`${name} Bellway`, qualifier];
    case "Ventrica":
      return [`${name} Ventrica`, qualifier];
  }
  // biome-ignore lint/style/useDefaultSwitchClause: intentional passthrough
  switch (id) {
    case "MossMotherTrans":
    case "SilkSpearTrans":
    case "BellBeastTrans":
    case "SwiftStepTrans":
    case "Lace1Trans":
    case "DriftersCloakTrans":
    case "MoorwingTrans":
    case "ClingGripTrans":
    case "TrobbioTrans":
    case "ClawlineTrans":
    case "VaultkeepersMelodyTrans":
    case "ArchitectsMelodyTrans":
    case "ConductorsMelodyTrans":
    case "ReaperCrestTrans":
    case "WandererCrestTrans":
    case "BeastCrestTrans":
    case "ArchitectCrestTrans":
    case "ShamanCrestTrans":
    case "SharpdartTrans":
    case "ThreadStormTrans":
    case "CrossStitchTrans":
    case "RuneRageTrans":
    case "PaleNailsTrans":
    case "NeedleStrikeTrans":
    case "WitchCrestTrans":
    case "SylphsongTrans":
    case "GreatConchfliesTrans":
    case "PhantomTrans":
    case "RagingConchflyTrans":
    case "TrailsEndTrans":
    case "FaydownCloakTrans":
    case "SilkSoarTrans":
    case "SisterSplinterTrans":
    case "TormentedTrobbioTrans":
    case "PalestagTrans":
    case "ForebrothersTrans":
      return [`${name} Exit`, qualifier];
    case "PostClawlineArenaTrans":
      return ["Clawline Arena Exit", qualifier];
    case "PostLace2ArenaTrans":
      return ["Lace 2 Arena Exit", qualifier];
    case "HuntersMarchPostMiddleArenaTransition":
      return ["Hunter's March Arena Exit", qualifier];
    case "TrailsEndMenu":
      return [`${name} Menu`, qualifier];
  }
  return [name, qualifier];
}

export function parseSplitsDefinitions(): Map<string, SplitDefinition> {
  if (splitDefinitions) {
    return splitDefinitions;
  }
  splitDefinitions = new Map<string, SplitDefinition>();
  for (const { description, key, tooltip } of splits) {
    const id = key;
    const [name, group] = getNameAndGroup({ description, id });
    splitDefinitions.set(id, {
      description,
      group,
      id,
      name,
      tooltip: tooltip.replace("\\n", ".\n"),
    });
  }

  return splitDefinitions;
}
