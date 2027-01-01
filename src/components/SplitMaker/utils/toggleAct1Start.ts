import { stringifyConfig } from "./stringifyConfig.ts";
import tryParseConfig from "./tryParseConfig.ts";

interface ToggleAct1StartOptions {
  configInput: string;
}

type ToggleAct1StartResult =
  | {
      success: true;
      newConfig: string;
    }
  | {
      success: false;
      error: string;
    };

export default function toggleAct1Start({
  configInput,
}: ToggleAct1StartOptions): ToggleAct1StartResult {
  const configObject = tryParseConfig(configInput);
  if (!configObject) {
    return {
      error:
        "Failed to parse config as JSON. If you manually edited the JSON configuration, check for editor errors.",
      success: false,
    };
  }

  let newConfig = structuredClone(configObject);

  if (newConfig.splits?.[0]?.id === "StartNewGame") {
    newConfig.splits[0].id = "Act1Start";
    // so offset appears at the top of the serialized config
    newConfig = {
      offset: "00:00:21.7600000",
      ...newConfig,
    };
  } else if (newConfig.splits?.[0]?.id === "Act1Start") {
    newConfig.splits[0].id = "StartNewGame";
    delete newConfig.offset;
  } else {
    return {
      error:
        "Cannot toggle autosave start unless the first split is either StartNewGame or Act1Start",
      success: false,
    };
  }
  return {
    newConfig: stringifyConfig(newConfig),
    success: true,
  };
}
