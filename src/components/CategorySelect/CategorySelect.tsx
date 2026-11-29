import type { ReactNode } from "react";
import { useCallback } from "react";
import type { SingleValue } from "react-select";
import { createFilter } from "react-select";
import type { CategoryDefinition } from "../../asset/hollowknight/categories/category-directory.json.d";
import BaseSelect from "../BaseSelect";
import CategorySelectOption from "./CategorySelectOption";
import CategorySelectSelectContainer from "./CategorySelectSelectContainer";
import CategorySelectSingleValue from "./CategorySelectSingleValue";
import type { CategoryOption } from "./category-select-util";
import { defToOption, filterConfig, optionToDef } from "./category-select-util";

interface Props {
  data?: Record<string, Array<CategoryDefinition>>;
  defaultValue: CategoryDefinition | null;
  disabled: boolean;
  id: string;
  onChange: (newValue: CategoryDefinition | null) => void;
}

export default function CategorySelect({
  data,
  defaultValue,
  disabled,
  id,
  onChange,
}: Props): ReactNode {
  const baseSelectOnChange = useCallback(
    (newValue: SingleValue<CategoryOption>): void =>
      onChange(newValue ? optionToDef(newValue) : null),
    [onChange],
  );
  if (!data) {
    return <BaseSelect id={id} />;
  }
  const optGroups = Object.entries(data).map(([groupName, groupEntries]) => {
    const options = groupEntries.map(defToOption);
    return {
      label: groupName,
      options,
    };
  });

  return (
    <BaseSelect<CategoryOption>
      components={{
        Option: CategorySelectOption,
        SelectContainer: CategorySelectSelectContainer,
        SingleValue: CategorySelectSingleValue,
      }}
      defaultValue={defaultValue ? defToOption(defaultValue) : undefined}
      filterOption={createFilter(filterConfig)}
      id={id}
      isDisabled={disabled}
      onChange={baseSelectOnChange}
      options={optGroups}
      placeholder="Pre-made Category: Select or type to search..."
    />
  );
}
