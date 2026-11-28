import type { CategoryDefinition } from "../../asset/hollowknight/categories/category-directory.json.d";

export interface CategoryOption {
  data?: {
    routeNotesURL?: string;
    searchTerms?: Array<string>;
  };
  label: string;
  value: string;
}

interface FilterOptionOption<Option> {
  readonly data: Option;
  readonly label: string;
  readonly value: string;
}

export const filterConfig = {
  stringify: (option: FilterOptionOption<CategoryOption>): string => {
    const searchTerms = option.data.data?.searchTerms?.join(" ");
    const defaultStringified = `${option.label} ${option.value}`;
    if (searchTerms) {
      return `${defaultStringified} ${searchTerms}`;
    }
    return defaultStringified;
  },
};

export function defToOption({
  fileName,
  displayName,
  data,
}: CategoryDefinition): CategoryOption {
  return {
    data,
    label: displayName,
    value: fileName,
  };
}

export function optionToDef({
  value,
  label,
  data,
}: CategoryOption): CategoryDefinition {
  return {
    data,
    displayName: label,
    fileName: value,
  };
}
