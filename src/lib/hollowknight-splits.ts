import type { SplitDefinition } from "./splits-shared.ts";

const DESCRIPTION_NAME_REGEX = /(?<name>.+)\s+\((?<qualifier>.+)\)/u;

const DREAM_NAIL_REGEX = /Dream Nail/u;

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

  switch (id) {
    case "AspidHunter":
      return ["Aspid Arena", "Enemy"];
    case "ColosseumBronze":
      return ["Trial of the Warrior", qualifier];
    case "ColosseumGold":
      return ["Trial of the Fool", qualifier];
    case "ColosseumSilver":
      return ["Trial of the Conqueror", qualifier];
    case "CrystalGuardian1":
      return ["Crystal Guardian", qualifier];
    case "CrystalGuardian2":
      return ["Enraged Guardian", qualifier];
    case "DreamNail2":
      return ["Awoken Dream Nail", qualifier];
    case "HollowKnightDreamnail":
      return ["Hollow Knight", qualifier];
    case "HuskMiner":
      return ["Myla", "Enemy"];
    case "MegaMossCharger":
      return ["Massive Moss Charger", qualifier];
    case "NightmareLanternDestroyed":
      return ["Banishment", qualifier];
    case "Pantheon1":
      return ["Pantheon of the Master", qualifier];
    case "Pantheon2":
      return ["Pantheon of the Artist", qualifier];
    case "Pantheon3":
      return ["Pantheon of the Sage", qualifier];
    case "Pantheon4":
      return ["Pantheon of the Knight", qualifier];
    case "Pantheon5":
      return ["Pantheon of Hallownest", qualifier];
    case "UnchainedHollowKnight":
      return ["THK Scream", qualifier];
    case "WhiteFragmentLeft":
      return ["Queen Fragment", qualifier];
    case "WhiteFragmentRight":
      return ["King Fragment", qualifier];
    case "Zote1":
      return ["Vengefly King (Zote)", "Boss"];
    case "TransShadeSoul":
      return ["Shade Soul Exit", qualifier];
    case "TransMapCrossroads":
      return ["Crossroads Map Exit", qualifier];
    case "TransTearWithGrub":
      return ["Isma's Tear w/ Grub Exit", qualifier];
    case "LumaflyLanternTransition":
      return ["Lumafly Lantern Exit", qualifier];
    case "BrokenVesselTrans":
    case "PreGrimmShopTrans":
    case "TransFlame1":
    case "TransFlame2":
    case "TransFlame3":
    case "NailUpgrade1Transition":
    case "NailUpgrade2Transition":
    case "NailUpgrade3Transition":
    case "NailUpgrade4Transition":
      return [`${name} Exit`, qualifier];
    case "BenchGreenpathStag":
    case "BenchQGStag":
    case "BenchRGStag":
      return [`${name} Bench`, qualifier];
    case "AncestralMound":
    case "BasinEntry":
    case "EnterBeastDen":
    case "EnterCityTollBenchRoom":
    case "EnterCrossroads":
    case "EnterCrown":
    case "EnterDeepnest":
    case "EnterDirtmouth":
    case "EnterGodhome":
    case "EnterGreenpath":
    case "EnterGreenpathWithOvercharm":
    case "EnterJunkPit":
    case "EnterNKG":
    case "EnterNosk":
    case "EnterRafters":
    case "EnterSanctum":
    case "EnterSanctumWithShadeSoul":
    case "EnterLoveTower":
    case "FogCanyonEntry":
    case "HiveEntry":
    case "KingdomsEdgeEntry":
    case "Pantheon1to4Entry":
    case "Pantheon5Entry":
    case "WaterwaysEntry":
      return [`Enter ${name}`, qualifier];
    case "QueensGardensEntry":
      return ["Enter Queen's Gardens", qualifier];
    case "PathOfPainEntry":
      return ["Enter Path of Pain", "Transition"];
    case "RadianceBoss":
    case "HollowKnightBoss":
      return [name, "Practice"];
    case "BeastsDenTrapBench":
      return ["Trap Bench", qualifier];
    case "WatcherChandelier":
      return ["Chandelier", qualifier];
    case "Hegemol":
      return ["Herrah", qualifier];
    case "Lurien":
      return ["Lurien", qualifier];
    case "Monomon":
      return ["Monomon", qualifier];
    case "PureSnail":
      return ["Pure Snail", qualifier];
    case "QueensGardensPostArenaTransition":
      return ["QG Arena Exit", qualifier];
    case "SoulTyrantEssenceWithSanctumGrub":
      return ["S. Tyrant w/ Sanctum Grub", qualifier];
    case "TransDescendingDark":
      return ["Descending Dark Exit", qualifier];
    case "TransClaw":
      return ["Mantis Claw Exit", qualifier];
    case "TransVS":
      return ["Vengeful Spirit Exit", qualifier];
    case "TransTear":
      return ["Isma's Tear Exit", qualifier];
    case "ElderHuTrans":
      return ["Elder Hu Exit", qualifier];
    case "MegaMossChargerTrans":
      return ["Massive Moss Charger Exit", qualifier];
    case "BlackKnightTrans":
      return ["Watcher Knight Exit", qualifier];
    case "VengeflyKingTrans":
      return ["Vengefly King Exit", qualifier];
    case "TransGorgeousHusk":
      return ["Gorgeous Husk Exit", qualifier];
    case "TransCollector":
      return ["Collector Exit", qualifier];
    default:
      break;
  }

  switch (qualifier) {
    case "Charm Notch":
      return [`${name} Notch`, qualifier];
    case "Essence": {
      if (name.includes("Essence")) {
        return [name, qualifier];
      }
      return [`${name} Essence`, qualifier];
    }
    case "Fragment":
      return [name, "Upgrade"];
    case "Grub":
      return [name.slice("Rescued ".length), qualifier];
    case "Pantheon":
      return [name, "Boss"];
    case "Room":
      return [name, "Transition"];
    case "Stag Station":
      return [`${name} Stag`, qualifier];
    case "Completed":
    case "Dreamgate":
    case "Lever":
    case "Spot":
    case "Tram":
      return [name, "Event"];
    case "Killed":
    case "Mini Boss":
      return [name, "Enemy"];
    case "Ore":
    case "Obtain":
      if (DREAM_NAIL_REGEX.test(name)) {
        return [name, "Essence"];
      }
      return [name, "Item"];
    case "Old Dreamer Timing":
      return [name, "Dreamer"];
    default:
      break;
  }

  switch (name) {
    case "Whispering Root":
      return [`${qualifier} Root`, "Whispering Root"];
    default:
      break;
  }

  return [name, qualifier];
}
