import type { ReactNode } from "react";
import { useCallback, useMemo } from "react";
import { IoMdInformationCircleOutline } from "react-icons/io";
import type {
  CSSObjectWithLabel,
  GroupBase,
  OptionProps,
  PropsValue,
  SelectComponentsConfig,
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

const BAES_SELECT_COMPONENTS: SelectComponentsConfig<
  SplitOption,
  false,
  GroupBase<SplitOption>
> = { Option: SplitSelectOption };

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
      components={BAES_SELECT_COMPONENTS}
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
