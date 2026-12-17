import type { ReactNode } from "react";
import { IoMdInformationCircleOutline } from "react-icons/io";
import type { GroupBase, OptionProps } from "react-select";
import { components } from "react-select";
import Tooltip from "../Tooltip";

export interface SplitOption {
  group: string;
  label: string;
  name: string;
  tooltip: string;
  value: string;
}

export default function SplitSelectOption<
  IsMulti extends boolean = false,
  Group extends GroupBase<SplitOption> = GroupBase<SplitOption>,
>({ children, ...rest }: OptionProps<SplitOption, IsMulti, Group>): ReactNode {
  const { tooltip, value } = rest.data;
  return (
    <components.Option {...rest}>
      <div style={{ alignItems: "center", display: "flex", gap: "8px" }}>
        <span style={{ flex: 1 }}>{children}</span>
        <span style={{ fontFamily: "monospace", fontSize: "14px" }}>
          {value}
        </span>
        {tooltip ? (
          <Tooltip content={tooltip}>
            <span
              aria-label={tooltip}
              role="img"
              style={{ cursor: "help", display: "inline-flex" }}
            >
              <IoMdInformationCircleOutline size="1.2em" />
            </span>
          </Tooltip>
        ) : null}
      </div>
    </components.Option>
  );
}
