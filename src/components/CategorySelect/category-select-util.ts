import type { CategoryDefinition } from "../../lib/categories.ts";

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
  displayName,
  fileName,
  routeNotesURL,
  searchTerms,
}: CategoryDefinition): CategoryOption {
  return {
    data: {
      routeNotesURL,
      searchTerms,
    },
    label: displayName,
    value: fileName,
  };
}

export function optionToDef({
  data,
  label,
  value,
}: CategoryOption): CategoryDefinition {
  return {
    displayName: label,
    fileName: value,
    routeNotesURL: data?.routeNotesURL,
    searchTerms: data?.searchTerms,
  };
}
