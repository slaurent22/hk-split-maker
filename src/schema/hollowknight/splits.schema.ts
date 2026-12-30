import { hkParseSplitsDefinitions } from "../../lib/splits";
import type { SplitDefinition } from "../../lib/splits-shared";
import SplitConfigSchemaSource from "./splits.schema.json";

const SPLITS: Array<SplitDefinition> = [...hkParseSplitsDefinitions().values()];

const SPLITS_SCHEMA = SPLITS.map(
  ({ description: title, tooltip: description, id }) => ({
    const: id,
    description,
    title,
  }),
);

const SUBSPLITS_SCHEMA = SPLITS.map(
  ({ description: title, tooltip: description, id }) => ({
    const: `-${id}`,
    description: `(subsplit) ${description}`,
    title,
  }),
);

interface SplitIdItem {
  const: string;
  description: string;
  title: string;
}

const startTriggers = SplitConfigSchemaSource.properties
  .startTriggeringAutosplit as {
  enum: Array<string>;
};

startTriggers.enum = startTriggers.enum.concat(SPLITS.map(({ id }) => id));

const splitId = SplitConfigSchemaSource.properties.splits.items.properties
  .splitId as {
  oneOf: Array<SplitIdItem>;
};

splitId.oneOf = splitId.oneOf.concat(SPLITS_SCHEMA).concat(SUBSPLITS_SCHEMA);

// biome-ignore lint/plugin: re-exporting a mutated import, no inline form exists
export default SplitConfigSchemaSource;
