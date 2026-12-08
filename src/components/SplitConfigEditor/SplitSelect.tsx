import type { ReactNode } from "react";
import { useCallback, useMemo } from "react";
import type {
  CSSObjectWithLabel,
  GroupBase,
  OptionProps,
  PropsValue,
  SingleValue,
} from "react-select";
import { components } from "react-select";
import { useSplitsFunctions } from "../../hooks";
import BaseSelect from "../BaseSelect";
import Tooltip from "../Tooltip";

export interface SplitOption {
  label: string;
  tooltip: string;
  value: string;
}

interface Props {
  controlStyleOverrides?: CSSObjectWithLabel;
  disabled?: boolean;
  id: string;
  onChange: (newValue: SplitOption | null) => void;
  value?: PropsValue<SplitOption>;
}

function SplitSelectOption<
  IsMulti extends boolean = false,
  Group extends GroupBase<SplitOption> = GroupBase<SplitOption>,
>({ children, ...rest }: OptionProps<SplitOption, IsMulti, Group>): ReactNode {
  return (
    <Tooltip content={rest.data.tooltip}>
      <components.Option {...rest}>
        {children}
        <span
          style={{
            float: "right",
            fontFamily: "monospace",
            fontSize: "14px",
          }}
        >
          {rest.data.value}
        </span>
      </components.Option>
    </Tooltip>
  );
}

export default function SplitSelect({
  controlStyleOverrides,
  disabled,
  id,
  onChange,
  value,
}: Props): ReactNode {
  const { getSelectOptionGroups } = useSplitsFunctions();
  const options = useMemo(
    () => getSelectOptionGroups(),
    [getSelectOptionGroups],
  );
  const baseSelectOnChange = useCallback(
    (newValue: SingleValue<SplitOption>): void => onChange(newValue ?? null),
    [onChange],
  );
  return (
    <BaseSelect<SplitOption>
      components={{ Option: SplitSelectOption }}
      controlStyleOverrides={controlStyleOverrides}
      id={id}
      isDisabled={disabled}
      onChange={baseSelectOnChange}
      options={options}
      placeholder="Add autosplit: Select or type to search..."
      value={value}
    />
  );
}
