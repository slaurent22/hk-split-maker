import type { ReactNode } from "react";
import { useCallback, useMemo } from "react";
import type {
  CSSObjectWithLabel,
  GroupBase,
  PropsValue,
  SelectComponentsConfig,
  SingleValue,
} from "react-select";
import { useSplitsFunctions } from "../../hooks/index.ts";
import BaseSelect from "../BaseSelect.tsx";
import type { SplitOption } from "./SplitSelectOption.tsx";
import SplitSelectOption from "./SplitSelectOption.tsx";

interface Props {
  autoFocus?: boolean;
  controlStyleOverrides?: CSSObjectWithLabel;
  defaultMenuIsOpen?: boolean;
  disabled?: boolean;
  id: string;
  onBlur?: () => void;
  onChange: (newValue: SplitOption | null) => void;
  value?: PropsValue<SplitOption>;
}

const SPLIT_SELECT_COMPONENTS: SelectComponentsConfig<
  SplitOption,
  false,
  GroupBase<SplitOption>
> = { Option: SplitSelectOption };

export default function SplitSelect({
  autoFocus,
  controlStyleOverrides,
  defaultMenuIsOpen,
  disabled,
  id,
  onBlur,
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
      autoFocus={autoFocus}
      components={SPLIT_SELECT_COMPONENTS}
      controlStyleOverrides={controlStyleOverrides}
      defaultMenuIsOpen={defaultMenuIsOpen}
      id={id}
      isDisabled={disabled}
      onBlur={onBlur}
      onChange={baseSelectOnChange}
      options={options}
      placeholder="Add autosplit: Select or type to search..."
      value={value}
    />
  );
}
