import type { ReactNode } from "react";
import type { GroupBase, OptionProps } from "react-select";
import { components } from "react-select";
import type { CategoryOption } from "./category-select-util.ts";
import RouteNotesLink from "./RouteNotesLink.tsx";
import SchyPicture from "./SchyPicture.tsx";

export default function CategorySelectOption<
  IsMulti extends boolean = false,
  Group extends GroupBase<CategoryOption> = GroupBase<CategoryOption>,
>({
  children,
  ...rest
}: OptionProps<CategoryOption, IsMulti, Group>): ReactNode {
  const { data, isSelected } = rest;
  return (
    <components.Option {...rest}>
      {children}
      {rest.data.value === "pop" && <SchyPicture />}
      {data.data?.routeNotesURL ? (
        <RouteNotesLink isSelected={isSelected} url={data.data.routeNotesURL} />
      ) : null}
    </components.Option>
  );
}
