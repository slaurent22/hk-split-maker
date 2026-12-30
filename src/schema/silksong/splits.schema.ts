import { ssParseSplitsDefinitions } from "../../lib/splits";
import type { SplitDefinition } from "../../lib/splits-shared";
import SplitConfigSchemaSource from "./splits.schema.json";

const SPLITS: Array<SplitDefinition> = [...ssParseSplitsDefinitions().values()];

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

const splitId = SplitConfigSchemaSource.properties.splits.items.properties
  .splitId as {
  oneOf: Array<SplitIdItem>;
};

splitId.oneOf = splitId.oneOf.concat(SPLITS_SCHEMA).concat(SUBSPLITS_SCHEMA);

// biome-ignore lint/plugin: re-exporting a mutated import, no inline form exists
export default SplitConfigSchemaSource;
