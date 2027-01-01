import icons from "../../asset/silksong/icons/icons.ts";
import { ssParseSplitsDefinitions } from "../../lib/splits.ts";
import type { SplitDefinition } from "../../lib/splits-shared.ts";
import SplitConfigSchemaSource from "./splits.schema.json";

const SPLITS: Array<SplitDefinition> = [...ssParseSplitsDefinitions().values()];

const SPLITS_SCHEMA = SPLITS.map(({ description, tooltip, id }) => ({
  documentation: `${description}: ${tooltip}`,
  id,
}));

const SUBSPLITS_SCHEMA = SPLITS_SCHEMA.map(({ id, documentation }) => ({
  documentation: `(subsplit) ${documentation}`,
  id: `-${id}`,
}));

// a single enum validates far faster than a oneOf with a branch per split
const splitId = SplitConfigSchemaSource.properties.splits.items.properties
  .id as {
  enum: Array<string>;
  enumDescriptions: Array<string>;
};

const allSplits = SPLITS_SCHEMA.concat(SUBSPLITS_SCHEMA);
splitId.enum = allSplits.map(({ id }) => id);
splitId.enumDescriptions = allSplits.map(({ documentation }) => documentation);

// biome-ignore lint/nursery/useExplicitType: I can't be bothered
const { splits } = SplitConfigSchemaSource.properties;
const iconSchema = splits.items.properties.icon as { enum: Array<string> };
iconSchema.enum = Object.keys(icons);

// biome-ignore lint/plugin: re-exporting a mutated import, no inline form exists
export default SplitConfigSchemaSource;
