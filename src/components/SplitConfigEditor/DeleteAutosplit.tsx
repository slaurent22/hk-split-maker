import type { ReactNode } from "react";
import { useCallback } from "react";
import { TiDelete } from "react-icons/ti";
import type { Config } from "../../lib/lss";
import Tooltip from "../Tooltip";

interface Props {
  index: number;
  onChange: (newConfig: Partial<Config>) => void;
  parsedConfig: Partial<Config>;
}

export default function DeleteAutosplit({
  index,
  onChange,
  parsedConfig,
}: Props): ReactNode {
  const deleteOnChange = useCallback((): void => {
    if (!parsedConfig.splitIds) {
      return;
    }
    onChange({
      ...parsedConfig,
      splitIds: [
        ...parsedConfig.splitIds.slice(0, index),
        ...parsedConfig.splitIds.slice(index + 1),
      ],
    });
  }, [index, onChange, parsedConfig]);
  return (
    <Tooltip content="Delete this autosplit">
      <TiDelete
        onClick={deleteOnChange}
        size="1.5em"
        style={{ cursor: "pointer" }}
      />
    </Tooltip>
  );
}
