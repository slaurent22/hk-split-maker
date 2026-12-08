import type { ReactNode } from "react";
import { useCallback, useMemo } from "react";
import type {
  CSSObjectWithLabel,
  GroupBase,
  PropsValue,
  SelectComponentsConfig,
  SingleValue,
} from "react-select";
import { useSplitsFunctions } from "../../hooks";
import BaseSelect from "../BaseSelect";
import type { SplitOption } from "./SplitSelectOption";
import SplitSelectOption from "./SplitSelectOption";

interface Props {
  controlStyleOverrides?: CSSObjectWithLabel;
  disabled?: boolean;
  id: string;
  onChange: (newValue: SplitOption | null) => void;
  value?: PropsValue<SplitOption>;
}

const SPLIT_SELECT_COMPONENTS: SelectComponentsConfig<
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
      components={SPLIT_SELECT_COMPONENTS}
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
