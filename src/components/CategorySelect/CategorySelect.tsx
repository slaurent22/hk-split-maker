import type { ReactNode } from "react";
import { useCallback, useMemo } from "react";
import type { SingleValue } from "react-select";
import { createFilter } from "react-select";
import type {
  CategoryDefinition,
  CategoryDirectory,
} from "../../lib/categories.ts";
import BaseSelect from "../BaseSelect.tsx";
import CategorySelectOption from "./CategorySelectOption.tsx";
import CategorySelectSelectContainer from "./CategorySelectSelectContainer.tsx";
import CategorySelectSingleValue from "./CategorySelectSingleValue.tsx";
import type { CategoryOption } from "./category-select-util.ts";
import {
  defToOption,
  filterConfig,
  optionToDef,
} from "./category-select-util.ts";

interface Props {
  data: CategoryDirectory;
  disabled: boolean;
  id: string;
  onChange: (newValue: CategoryDefinition | null) => void;
  value: CategoryDefinition | null;
}

export default function CategorySelect({
  data,
  disabled,
  id,
  onChange,
  value,
}: Props): ReactNode {
  const baseSelectOnChange = useCallback(
    (newValue: SingleValue<CategoryOption>): void =>
      onChange(newValue ? optionToDef(newValue) : null),
    [onChange],
  );

  const optGroups = useMemo(
    () =>
      Object.entries(data).map(([groupName, groupEntries]) => ({
        label: groupName,
        options: groupEntries.map(defToOption),
      })),
    [data],
  );

  const selectedOption = useMemo(
    () => (value ? defToOption(value) : null),
    [value],
  );

  return (
    <div>
      <label className="small-caps text-white" htmlFor={`${id}-input`}>
        Pre-made Category
      </label>
      <BaseSelect<CategoryOption>
        className="mt-1"
        components={{
          Option: CategorySelectOption,
          SelectContainer: CategorySelectSelectContainer,
          SingleValue: CategorySelectSingleValue,
        }}
        filterOption={createFilter(filterConfig)}
        id={id}
        inputId={`${id}-input`}
        isDisabled={disabled}
        onChange={baseSelectOnChange}
        options={optGroups}
        placeholder="Select or type to search..."
        value={selectedOption}
      />
    </div>
  );
}
