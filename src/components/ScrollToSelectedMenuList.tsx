import type { ReactNode } from "react";
import { useCallback, useLayoutEffect, useRef } from "react";
import type { GroupBase, MenuListProps } from "react-select";
import { components } from "react-select";

export default function ScrollToSelectedMenuList<
  Option,
  IsMulti extends boolean = false,
  Group extends GroupBase<Option> = GroupBase<Option>,
>(props: MenuListProps<Option, IsMulti, Group>): ReactNode {
  const { innerRef } = props;
  const listRef = useRef<HTMLDivElement | null>(null);

  // react-select needs its own ref too, so forward to both
  const setRefs = useCallback(
    (el: HTMLDivElement | null): void => {
      listRef.current = el;
      (innerRef as (el: HTMLDivElement | null) => void)(el);
    },
    [innerRef],
  );

  useLayoutEffect(() => {
    const list = listRef.current;
    const selected = list?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (list && selected) {
      list.scrollTop =
        selected.offsetTop - list.clientHeight / 2 + selected.clientHeight / 2;
    }
  }, []);

  return <components.MenuList {...props} innerRef={setRefs} />;
}
