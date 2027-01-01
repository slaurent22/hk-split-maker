import JSON5 from "json5";
import type { Config } from "../../../lib/lss.ts";

export default function tryParseConfig(configInput: string): Config | null {
  try {
    return JSON5.parse<Config>(configInput);
  } catch (e) {
    console.error("tryParseConfig error:", e);
    return null;
  }
}
