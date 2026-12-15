import type { ReactNode } from "react";
import { useCallback, useEffect, useRef } from "react";
import type { GroupBase, MenuListProps } from "react-select";
import { components } from "react-select";

export default function ScrollToSelectedMenuList<
  Option,
  IsMulti extends boolean = false,
  Group extends GroupBase<Option> = GroupBase<Option>,
>(props: MenuListProps<Option, IsMulti, Group>): ReactNode {
  const { innerRef } = props;
  const listRef = useRef<HTMLDivElement | null>(null);

  const setRefs = useCallback(
    (el: HTMLDivElement | null): void => {
      listRef.current = el;
      (innerRef as (el: HTMLDivElement | null) => void)(el);
    },
    [innerRef],
  );

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const list = listRef.current;
      const selected = list?.querySelector<HTMLElement>(
        '[aria-selected="true"]',
      );
      if (!(list && selected)) {
        return;
      }
      const listRect = list.getBoundingClientRect();
      const selRect = selected.getBoundingClientRect();
      list.scrollTop +=
        selRect.top - listRect.top - list.clientHeight / 2 + selRect.height / 2;
    });
    return (): void => cancelAnimationFrame(frame);
  }, []);

  return <components.MenuList {...props} innerRef={setRefs} />;
}
