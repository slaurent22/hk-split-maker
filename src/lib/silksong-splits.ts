import type { SplitDefinition } from "./splits-shared.ts";

const DESCRIPTION_NAME_REGEX = /(?<name>.+)\s+\((?<qualifier>.+)\)/u;

export function getNameAndGroup({
  description,
  id,
}: Pick<SplitDefinition, "description" | "id">): [string, string] {
  const match = DESCRIPTION_NAME_REGEX.exec(description);
  let name = description;
  let qualifier = "Other";

  if (match?.groups) {
    ({ name, qualifier } = match.groups);
  }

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
    default:
      break;
  }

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
    case "SeafarerCrestTrans":
    case "PlasmalaxTrans":
    case "StraightPinTrans":
    case "PimpilloTrans":
    case "TwistedBudTrans":
      return [`${name} Exit`, qualifier];
    case "PostClawlineArenaTrans":
      return ["Clawline Arena Exit", qualifier];
    case "PostLace2ArenaTrans":
      return ["Lace 2 Arena Exit", qualifier];
    case "HuntersMarchPostMiddleArenaTransition":
      return ["Hunter's March Arena Exit", qualifier];
    case "TrailsEndMenu":
    case "AbershamTheInsatiableMenu":
    case "PlasmidiaMenu":
    case "VaultkeepersMelodyMenu":
    case "ConductorsMelodyMenu":
      return [`${name} Menu`, qualifier];
    default:
      break;
  }

  return [name, qualifier];
}
