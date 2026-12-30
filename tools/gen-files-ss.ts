import { writeFile } from "node:fs/promises";
import splits from "../src/asset/silksong/splits.json" with { type: "json" };
import type { ParsedSplit } from "./gen-files-utils.ts";
import {
  createIconExports,
  createIconImportsBase,
  parseSplitsDefinitions,
} from "./gen-files-utils.ts";
import { writeJSON } from "./utils.ts";

const FILE = {
  EVERY: "./src/asset/silksong/categories/every.json",
  ICONS: "./src/asset/silksong/icons/icons.ts",
};

async function createEvery(parsedSplits: Array<ParsedSplit>): Promise<void> {
  // biome-ignore assist/source/useSortedKeys: maintain output order for every.json
  const every = {
    categoryName: "EVERY AUTOSPLIT",
    splits: [
      { splitId: "StartNewGame" },
      ...parsedSplits.map(({ id }) => ({ splitId: id })),
    ],
    gameName: "Hollow Knight: Silksong Category Extensions",
  };
  await writeJSON(FILE.EVERY, every);
}

const NEW_ID_MAP: Record<string, string> = {};

function getUrl(id: string, qualifier: string): string {
  if (qualifier === "Upgrade") {
    switch (id) {
      // Crests
      case "HunterCrestEvo1":
        return getUrl("HunterCrestEvo1", "Crest");
      case "VesticrestYellowSlot":
        return getUrl("VesticrestYellowSlot", "Crest");
      case "VesticrestBlueSlot":
        return getUrl("VesticrestBlueSlot", "Crest");
      case "HunterCrestEvo2":
        return getUrl("HunterCrestEvo2", "Crest");
      case "SeafarerCrestEvo":
        return getUrl("SeafarerCrestEvo", "Crest");
      default:
        break;
    }
  }
  switch (id) {
    // Misc
    case "ManualSplit":
    case "StartNewGame":
    case "PlayerDeath":
    case "AnyTransition":
    case "Act1Start":
    case "TransitionExcludingDiscontinuities":
      return getUrl("Hornet", "Misc");
    case "BenchAny":
    case "BenchHalfwayHome":
    case "BenchChoralChambersBelowDining":
      return getUrl("Bench", "Misc");

    // Menu
    case "Menu":
    case "TrailsEndMenu":
      return getUrl("Map", "Item");
    case "MenuNeedolinMemory":
      return getUrl("Needolin", "Skill");
    case "VaultkeepersMelodyMenu":
      return getUrl("VaultkeepersMelody", "Melody");
    case "ConductorsMelodyMenu":
      return getUrl("ConductorsMelody", "Melody");

    // Bell
    case "MarrowBell":
    case "MarrowBellExit":
    case "DeepDocksBell":
    case "DeepDocksBellExit":
    case "GreymoorBell":
    case "GreymoorBellExit":
    case "ShellwoodBell":
    case "ShellwoodBellExit":
    case "BellhartBell":
    case "BellhartBellExit":
    case "SongclaveBell":
    case "SongclaveBellExit":
      return getUrl("Bell", "Misc");

    // Mask Shard
    case "MaskShard1":
    case "MaskShard2":
    case "MaskShard3":
    case "MaskShard5":
    case "MaskShard6":
    case "MaskShard7":
    case "MaskShard9":
    case "MaskShard10":
    case "MaskShard11":
    case "MaskShard13":
    case "MaskShard14":
    case "MaskShard15":
    case "MaskShard17":
    case "MaskShard18":
    case "MaskShard19":
    case "OnObtainMaskShard":
      return getUrl("MaskShard", "Item");

    case "Mask1":
    case "Mask2":
    case "Mask3":
    case "Mask4":
    case "Mask5":
      return getUrl("Mask", "Item");

    // Spool Fragment
    case "SpoolFragment1":
    case "SpoolFragment3":
    case "SpoolFragment5":
    case "SpoolFragment7":
    case "SpoolFragment9":
    case "SpoolFragment11":
    case "SpoolFragment13":
    case "SpoolFragment15":
    case "SpoolFragment17":
    case "OnObtainSpoolFragment":
      return getUrl("SpoolFragment", "Item");

    case "Spool1":
    case "Spool2":
    case "Spool3":
    case "Spool4":
    case "Spool5":
    case "Spool6":
    case "Spool7":
    case "Spool8":
    case "Spool9":
      return getUrl("Spool", "Item");

    // Item
    case "BoneBottomSimpleKey":
    case "SinnersRoadSimpleKey":
    case "JubilanaSimpleKey":
    case "KarakSimpleKeyExit":
      return getUrl("SimpleKey", "Item");

    case "ToolPouch1":
    case "ToolPouch2":
    case "ToolPouch3":
    case "ToolPouch4":
      return getUrl("ToolPouch", "Item");

    case "CraftingKit1":
    case "CraftingKit2":
    case "CraftingKit3":
    case "CraftingKit4":
      return getUrl("CraftingKit", "Item");

    case "GreatTasteReward":
      return getUrl("PaleOil", "Item");

    case "OnObtainCogheartPiece":
      return getUrl("CogheartPiece1", "Collectable");
    case "OnObtainMemoryLocket":
      return getUrl("MemoryLocket", "Item");
    case "OnObtainCraftmetal":
      return getUrl("Craftmetal", "Item");
    case "PaleOil1":
    case "PaleOil2":
    case "PaleOil3":
      return getUrl("PaleOil", "Item");

    case "StraightPinTrans":
      return getUrl("StraightPin", "Tool");
    case "PimpilloTrans":
      return getUrl("Pimpillo", "Tool");
    case "EnterQuickSling":
      return getUrl("QuickSling", "Tool");

    case "TwistedBudTrans":
      return getUrl("TwistedBud", "Collectable");

    // Skill Transition
    case "SilkSpearTrans":
      return getUrl("SilkSpear", "Skill");
    case "SwiftStepTrans":
      return getUrl("SwiftStep", "Skill");
    case "DriftersCloakTrans":
      return getUrl("DriftersCloak", "Skill");
    case "ClingGripTrans":
      return getUrl("ClingGrip", "Skill");
    case "ClawlineTrans":
      return getUrl("Clawline", "Skill");
    case "SharpdartTrans":
      return getUrl("Sharpdart", "Skill");
    case "ThreadStormTrans":
      return getUrl("ThreadStorm", "Skill");
    case "CrossStitchTrans":
      return getUrl("CrossStitch", "Skill");
    case "RuneRageTrans":
      return getUrl("RuneRage", "Skill");
    case "PaleNailsTrans":
      return getUrl("PaleNails", "Skill");
    case "NeedleStrikeTrans":
      return getUrl("NeedleStrike", "Skill");
    case "SylphsongTrans":
      return getUrl("Sylphsong", "Skill");
    case "PostClawlineArenaTrans":
      return getUrl("Clawline", "Skill");
    case "FaydownCloakTrans":
      return getUrl("FaydownCloak", "Skill");
    case "SilkSoarTrans":
      return getUrl("SilkSoar", "Skill");

    // Crest Transition
    case "ReaperCrestTrans":
      return getUrl("ReaperCrest", "Crest");
    case "WandererCrestTrans":
      return getUrl("WandererCrest", "Crest");
    case "BeastCrestTrans":
      return getUrl("BeastCrest", "Crest");
    case "ArchitectCrestTrans":
      return getUrl("ArchitectCrest", "Crest");
    case "ShamanCrestTrans":
      return getUrl("ShamanCrest", "Crest");
    case "WitchCrestTrans":
      return getUrl("WitchCrest", "Crest");
    case "SeafarerCrestTrans":
      return getUrl("SeafarerCrest", "Crest");

    // Area Transition
    case "EnterGreymoor":
      return getUrl("Craw", "Enemy");
    case "EnterMist":
    case "LeaveMist":
    case "MistCrossing":
      return getUrl("Wraith", "Enemy");
    case "EnterHighHalls":
      return getUrl("Minister", "Enemy");
    case "EnterHighHallsArena":
      return getUrl("Maestro", "Enemy");
    case "EnterWormways":
      return getUrl("Grom", "Enemy");
    case "EnterShellwood":
      return getUrl("Phacia", "Enemy");
    case "EnterBellhart":
      return getUrl("Furm", "Enemy");
    case "EnterFarFields":
      return getUrl("Fertid", "Enemy");
    case "EnterHuntersMarch":
      return getUrl("Skarrlid", "Enemy");
    case "EnterBilewater":
      return getUrl("Stilkin", "Enemy");
    case "EnterMosshome":
      return getUrl("OvergrownPilgrim", "Enemy");
    case "EnterBlastedSteps":
      return getUrl("Judge", "Enemy");
    case "EnterSinnersRoad":
      return getUrl("Muckroach", "Enemy");
    case "EnterExhaustOrgan":
      return getUrl("Phantom", "Boss");
    case "EnterMemorium":
      return getUrl("Rhinogrund", "Enemy");
    case "EnterUpperWormways":
      return getUrl("Gromling", "Enemy");
    case "HuntersMarchPostMiddleArenaTransition":
      return getUrl("SkarrScout", "Enemy");
    case "EnterBoneBottom":
      return getUrl("Pebb", "NPC");
    case "EnterGrandGate":
      return getUrl("Act2Started", "Event");
    case "EnterWhisperingVaults":
      return getUrl("Lampbearer", "Enemy");
    case "EnterPutrifiedDucts":
      return getUrl("Barnak", "Enemy");
    case "EnterTheSlab":
      return getUrl("Wardenfly", "Enemy");
    case "EnterMountFay":
      return getUrl("Driftlin", "Enemy");
    case "EnterBrightvein":
      return getUrl("Mnemonord", "Enemy");
    case "DivingBellAbyssTrans":
      return getUrl("DivingBellKey", "Item");
    case "EnterAbyss":
      return getUrl("ShadowCreeper", "Enemy");
    case "LastDiveTrans":
      return getUrl("LastDive", "Event");
    case "EnterWispThicket":
      return getUrl("Wisp", "Enemy");
    case "UpperMountFayTrans":
      return getUrl("Mnemonid", "Enemy");
    case "EnterWeavenestAtla":
      return getUrl("ServitorIgnim", "Enemy");
    case "EnterHalfwayHome":
      return getUrl("Creige", "NPC");
    case "EnterHalfwayHomeBasement":
      return getUrl("SkarrStalker", "Enemy");
    case "EnterSongclave":
      return getUrl("Caretaker", "NPC");
    case "EnterWhiteward":
    case "SeenWhiteward":
      return getUrl("Surgeon", "Enemy");
    case "PostWhitewardElevatorTrans":
      return getUrl("Mortician", "Enemy");
    case "EnterSandsOfKarak":
      return getUrl("Crustcrawler", "Enemy");
    case "EnterVoltnest":
      return getUrl("Voltvyrm", "Boss");
    case "EnterRedMemory":
      return getUrl("ShamanSeeker", "NPC");
    case "EnterDestroyedCogworks":
      return getUrl("ShiningCog", "Misc");
    case "WardenflyCaptureTrans":
      return getUrl("Wardenfly", "Enemy");
    case "EnterCogworkCore":
      return getUrl("CogworkChoirbug", "Enemy");
    case "BellwayTrans":
      return getUrl("Bellway", "Misc");
    case "EnterTheCradle":
      return getUrl("Lace", "Boss");
    case "VentricaTrans":
      return getUrl("Ventrica", "Misc");
    case "ReverseAbyssEscapeTrans":
      return getUrl("Act3Started", "Event");
    case "EnterChoralChambers":
      return getUrl("ChoirFlyer", "Enemy");
    case "EnterCrawCourtroom":
      return getUrl("SquatcrawJuror", "Enemy");
    case "EnterSprintmasterCave":
      return getUrl("SprintmasterSwift", "NPC");
    case "EnterDeepDocks":
      return getUrl("FlintstoneFlyer", "Enemy");
    case "EnterUnderworks":
      return getUrl("Underworker", "Enemy");
    case "BoatbugTrans":
      return getUrl("Boat", "Misc");
    case "SubmarineTrans":
      return getUrl("Submarine", "Misc");
    case "EnterResearchBasement":
      return getUrl("ResearchersKey", "Item");
    case "EnterResearchLab":
      return getUrl("CreepingTokk", "Enemy");
    case "EnterDauntilus":
      return getUrl("ScourerBosun", "Enemy");
    case "DauntilusEscape":
      return getUrl("ScourerHookswain", "Enemy");
    case "EnterPharloomBay":
      return getUrl("StrengthOfTheSea", "Wish");
    case "EnterUpperPharloomBay":
      return getUrl("SeaOfSorrow", "Misc");
    case "EnterMarrow":
      return getUrl("SkullScuttler", "Enemy");

    // Boss Transition/Encountered
    case "MossMotherTrans":
      return getUrl("MossMother", "Boss");
    case "BellBeastTrans":
    case "BellBeastArenaExit":
      return getUrl("BellBeast", "Boss");
    case "Lace1Trans":
      return getUrl("Lace", "Boss");
    case "MoorwingTrans":
      return getUrl("Moorwing", "Boss");
    case "TrobbioTrans":
      return getUrl("Trobbio", "Boss");
    case "EnterLastJudge":
      return getUrl("LastJudge", "Boss");
    case "EnterNylethMemory":
      return getUrl("Nyleth", "Boss");
    case "EnterKhannMemory":
      return getUrl("CrustKingKhann", "Boss");
    case "EnterKarmelitaMemory":
      return getUrl("SkarrsingerKarmelita", "Boss");
    case "EnterVerdaniaMemory":
      return getUrl("LeafGlider", "Enemy");
    case "EnterSeth":
      return getUrl("Seth", "Boss");
    case "EnterBellEater":
      return getUrl("BellEater", "Boss");
    case "EnterVerdaniaCastle":
      return getUrl("CloverDancers", "Boss");
    case "GurrTheOutcastEncountered":
      return getUrl("GurrTheOutcast", "Boss");
    case "EnterFirstSinner":
    case "FirstSinnerEncountered":
    case "FirstSinnerArenaExit":
      return getUrl("FirstSinner", "Boss");
    case "LostLaceEncountered":
      return getUrl("LostLace", "Boss");
    case "EnterFatherOfTheFlame":
      return getUrl("FatherOfTheFlame", "Boss");
    case "LastJudgeEncountered":
      return getUrl("LastJudge", "Boss");
    case "EnterCogworkDancers":
    case "CogworkDancersEncountered":
      return getUrl("CogworkDancers", "Boss");
    case "TheUnravelledEncountered":
    case "TheUnravelledArenaExit":
      return getUrl("TheUnravelled", "Boss");
    case "EnterGreatConchflies":
    case "GreatConchfliesTrans":
      return getUrl("GreatConchflies", "Boss");
    case "PhantomTrans":
      return getUrl("Phantom", "Boss");
    case "RagingConchflyTrans":
      return getUrl("GreatConchflies", "Boss");
    case "EnterSecondSentinel":
    case "SecondSentinelBossEncountered":
      return getUrl("SecondSentinel", "Boss");
    case "NylethEncountered":
      return getUrl("Nyleth", "Boss");
    case "KhannEncountered":
      return getUrl("CrustKingKhann", "Boss");
    case "CloverDancersEncountered":
      return getUrl("CloverDancers", "Boss");
    case "PostLace2ArenaTrans":
      return getUrl("Lace", "Boss");
    case "WidowEncountered":
      return getUrl("Widow", "Boss");
    case "PlasmifiedZangoEncountered":
      return getUrl("PlasmifiedZango", "Boss");
    case "SisterSplinterEncountered":
    case "SisterSplinterTrans":
      return getUrl("SisterSplinter", "Boss");
    case "TrobbioEncountered":
      return getUrl("Trobbio", "Boss");
    case "TormentedTrobbioEncountered":
    case "TormentedTrobbioTrans":
      return getUrl("TormentedTrobbio", "Boss");
    case "EnterLace2":
      return getUrl("Lace", "Boss");
    case "PalestagTrans":
      return getUrl("Palestag", "Boss");
    case "ForebrothersTrans":
      return getUrl("Forebrothers", "Boss");
    case "PlasmalaxEncountered":
    case "PlasmalaxTrans":
      return getUrl("Plasmalax", "Boss");
    case "CaptainBluebloodEncountered":
      return getUrl("CaptainBlueblood", "Boss");
    case "AbershamTheInsatiableMenu":
      return getUrl("AbershamTheInsatiable", "Boss");
    case "EncounteredPlasmidia":
      return getUrl("LifebloodLure", "Tool");
    case "PlasmidiaMenu":
      return getUrl("Plasmidia", "Boss");
    case "EnterGroal":
      return getUrl("Groal", "Boss");
    case "SkullTyrant1Exit":
      return getUrl("SkullTyrant", "Boss");

    // Melody Transition
    case "VaultkeepersMelodyTrans":
      return getUrl("VaultkeepersMelody", "Melody");
    case "ArchitectsMelodyTrans":
      return getUrl("ArchitectsMelody", "Melody");
    case "ConductorsMelodyTrans":
      return getUrl("ConductorsMelody", "Melody");

    // Mini Boss
    case "WhisperingVaultsArena":
      return getUrl("Vaultkeeper", "Enemy");
    case "HighHallsArena":
    case "HighHallsArenaExit":
      return getUrl("ChoirClapper", "Enemy");
    case "DestroyedCogworksVoidArena":
      return getUrl("Undercrank", "Enemy");
    case "Skarrgard2":
    case "Skarrgard3":
      return getUrl("Skarrgard", "Enemy");
    case "BayAmbush":
      return getUrl("CaptainBlueblood", "Boss");
    case "DreadclawArenaEncountered":
      return getUrl("ScourerRigfly", "Enemy");
    case "GreymoorHalfwayArena":
    case "GreymoorHalfwayArenaExit":
      return getUrl("ThreadRaker", "Enemy");

    // Needle Upgrade
    case "NeedleUpgrade1":
      return getUrl("Needle1", "Item");
    case "NeedleUpgrade2":
      return getUrl("Needle2", "Item");
    case "NeedleUpgrade3":
      return getUrl("Needle3", "Item");
    case "NeedleUpgrade4":
      return getUrl("Needle4", "Item");

    // Boss
    case "Lace1":
    case "Lace2":
      return getUrl("Lace", "Boss");
    case "SavageBeastfly1":
    case "SavageBeastfly2":
      return getUrl("SavageBeastfly", "Boss");
    case "SkullTyrant1":
      return getUrl("SkullTyrant", "Boss");
    case "RagingConchfly":
      return getUrl("GreatConchflies", "Boss");

    // Flea
    case "SavedFleaHuntersMarch":
    case "SavedFleaBellhart":
    case "SavedFleaMarrow":
    case "SavedFleaDeepDocksSprint":
    case "SavedFleaFarFieldsPilgrimsRest":
    case "SavedFleaFarFieldsTrap":
    case "SavedFleaSandsOfKarak":
    case "SavedFleaBlastedSteps":
    case "SavedFleaWormways":
    case "SavedFleaDeepDocksArena":
    case "SavedFleaDeepDocksBellway":
    case "SavedFleaBilewaterOrgan":
    case "SavedFleaSinnersRoad":
    case "SavedFleaGreymoorRoof":
    case "SavedFleaGreymoorLake":
    case "SavedFleaWhisperingVaults":
    case "SavedFleaSongclave":
    case "SavedFleaMountFay":
    case "SavedFleaBilewaterTrap":
    case "SavedFleaBilewaterThieves":
    case "SavedFleaShellwood":
    case "SavedFleaSlabBellway":
    case "SavedFleaSlabCage":
    case "SavedFleaChoralChambersWind":
    case "SavedFleaChoralChambersCage":
    case "SavedFleaUnderworksCauldron":
    case "SavedFleaUnderworksWispThicket":
      return getUrl("Flea", "Misc");
    case "SavedFleaGiantFlea":
      return getUrl("GiantFlea", "Misc");
    case "SavedFleaVog":
      return getUrl("Vog", "Misc");
    case "SavedFleaKratt":
      return getUrl("Kratt", "Misc");

    case "SeenFleatopiaEmpty":
    case "CaravanTroupeGreymoor":
    case "CaravanTroupeBlastedSteps":
    case "CaravanTroupeFleatopia":
      return getUrl("Mooshka", "NPC");

    // Bellway
    case "PutrifiedDuctsStation":
    case "BellhartStation":
    case "FarFieldsStation":
    case "GrandBellwayStation":
    case "BlastedStepsStation":
    case "DeepDocksStation":
    case "GreymoorStation":
    case "SlabStation":
    case "BilewaterStation":
    case "ShellwoodStation":
      return getUrl("Bellway", "Misc");

    // Ventrica
    case "ChoralChambersTube":
    case "UnderworksTube":
    case "GrandBellwayTube":
    case "HighHallsTube":
    case "SongclaveTube":
    case "MemoriumTube":
      return getUrl("Ventrica", "Misc");

    // NPCs
    case "SeenShakraBonebottom":
    case "SeenShakraMarrow":
    case "SeenShakraDeepDocks":
    case "SeenShakraFarFields":
    case "SeenShakraWormways":
    case "SeenShakraGreymoor":
    case "SeenShakraBellhart":
    case "SeenShakraShellwood":
    case "SeenShakraHuntersMarch":
    case "SeenShakraBlastedSteps":
    case "SeenShakraSinnersRoad":
    case "SeenShakraMountFay":
    case "SeenShakraBilewater":
    case "SeenShakraSandsOfKarak":
    case "ShakraMapBuyout":
      return getUrl("Shakra", "NPC");

    case "MetJubilanaEnclave":
    case "JubilanaRescuedMemorium":
    case "JubilanaRescuedChoralChambers":
      return getUrl("Jubilana", "NPC");

    case "MetShermaEnclave":
    case "ShermaReturned":
      return getUrl("Sherma", "NPC");

    case "UnlockedPrinceCage":
    case "GreenPrinceInVerdania":
      return getUrl("GreenPrince", "NPC");

    case "BellhouseKeyConversation":
      return getUrl("BellhomeKey", "Item");
    case "PavoTimePassed":
      return getUrl("Pavo", "NPC");

    case "BallowMoved":
      return getUrl("Ballow", "NPC");

    case "MetMergwin":
      return getUrl("Mergwin", "NPC");

    case "YarnabySlap":
      return getUrl("Yarnaby", "NPC");

    // Events
    case "VerdaniaOrbsCollected":
      return getUrl("Verdanir", "Enemy");
    case "SoldRelic":
      return getUrl("Scrounge", "NPC");
    case "SilkAndSoulOffered":
      return getUrl("Wayfarer", "Misc");
    case "SoulSnareReady":
      return getUrl("SilkAndSoul", "Event");
    case "AbyssEscape":
      return getUrl("Act3Started", "Event");
    case "VerdaniaLakeFountainOrbs":
      return getUrl("Nuphar", "Enemy");
    case "CurseCrest":
    case "GainedCurse":
      return getUrl("Cursed", "Event");
    case "TrailsEndTrans":
      return getUrl("Shakra", "NPC");
    case "DeliveredCouriersRasher":
      return getUrl("CouriersRasher", "Item");
    case "CogheartPiece3":
      return getUrl("Cogheart", "Item");
    case "SecondSentinelAwoken":
      return getUrl("Cogheart", "Item");
    case "FleaFestivalBegin":
      return getUrl("FleaCaravan", "Misc");
    case "FleaFestivalEnd":
      return getUrl("PaleOil", "Item");
    case "MaggotsRemoved":
      return getUrl("Muckmaggot", "Enemy");
    case "UnlockSubmarine":
      return getUrl("Voyager", "Achievement");
    case "DestroyedDauntilusEngine":
      return getUrl("ScourerCannoneer", "Enemy");

    // Reelbugs
    case "Reelbug12":
      return getUrl("Squittle", "Reelbug");
    case "Reelbug22":
      return getUrl("Squibble", "Reelbug");
    case "Reelbug36":
      return getUrl("Watertokk", "Reelbug");
    case "Reelbug60":
      return getUrl("PlasmifiedSquibble", "Reelbug");
    case "OnObtainReelbug":
      return getUrl("Ooglig", "Reelbug");

    // Hearts and Memories
    case "HeartNyleth":
      return getUrl("PollenHeart", "Item");
    case "HeartKhann":
      return getUrl("EncrustedHeart", "Item");
    case "HeartKarmelita":
      return getUrl("HuntersHeart", "Item");
    case "HeartClover":
      return getUrl("ConjoinedHeart", "Item");
    case "RedMemory":
      return getUrl("Everbloom", "Item");

    // Ending
    case "EndingSplit":
    case "EndingA":
      return getUrl("GrandMotherSilk", "Boss");
    default:
      break;
  }

  const newId = NEW_ID_MAP[id] || id;
  return `./${qualifier}/${newId}.png`;
}

async function createIconImports(
  parsedSplits: Array<ParsedSplit>,
): Promise<void> {
  let output = createIconImportsBase(parsedSplits, getUrl);

  // non-split icons
  output += `import LostLace from "./Boss/LostLace.png";\n`;
  output += `import HunterCrest from "./Crest/HunterCrest.png";\n`;

  output += createIconExports(parsedSplits, ["LostLace", "HunterCrest"]);

  await writeFile(FILE.ICONS, output);
}

export async function genFilesSS(): Promise<void> {
  const parsedSplits: Array<ParsedSplit> = [
    ...parseSplitsDefinitions(splits).values(),
  ];
  await Promise.all([
    createEvery(parsedSplits),
    createIconImports(parsedSplits),
  ]);
}
