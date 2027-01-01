import type { ReactNode } from "react";
import type { ContainerProps, GroupBase } from "react-select";
import { components } from "react-select";
import ExternalLink from "../ExternalLink.tsx";
import type { CategoryOption } from "./category-select-util.ts";

export default function CategorySelectSelectContainer<
  IsMulti extends boolean = false,
  Group extends GroupBase<CategoryOption> = GroupBase<CategoryOption>,
>({
  children,
  ...rest
}: ContainerProps<CategoryOption, IsMulti, Group>): ReactNode {
  const selectedOption = rest.getValue()[0];
  return (
    <>
      <components.SelectContainer {...rest}>
        {children}
      </components.SelectContainer>
      {selectedOption?.data?.routeNotesURL ? (
        <ExternalLink
          href={selectedOption.data.routeNotesURL}
          style={{ display: "block", marginBottom: "0.5rem" }}
        >
          Route Notes for {selectedOption.label}
        </ExternalLink>
      ) : null}
    </>
  );
}
