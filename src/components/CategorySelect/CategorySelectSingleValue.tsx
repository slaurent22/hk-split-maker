import type { ReactNode } from "react";
import type { GroupBase, SingleValueProps } from "react-select";
import { components } from "react-select";
import type { CategoryOption } from "./category-select-util";
import SchyPicture from "./SchyPicture";

export default function CategorySelectSingleValue<
  IsMulti extends boolean = false,
  Group extends GroupBase<CategoryOption> = GroupBase<CategoryOption>,
>({
  children,
  ...rest
}: SingleValueProps<CategoryOption, IsMulti, Group>): ReactNode {
  return (
    <components.SingleValue {...rest}>
      {children}
      {rest.data.value === "pop" && <SchyPicture />}
      {rest.data.data?.routeNotesURL ? (
        <em style={{ float: "right" }}>Route notes available</em>
      ) : null}
    </components.SingleValue>
  );
}
