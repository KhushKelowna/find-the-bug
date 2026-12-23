import type { ComponentChildren, VNode } from "preact";
import { useEffect, useRef } from "preact/hooks";

/** A screen's main heading. It takes the focus when the screen opens, so keyboards and screen readers follow. */
export function Heading({ children, class: name }: { children: ComponentChildren; class?: string }): VNode {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, []);
  return (
    <h1 ref={ref} tabIndex={-1} class={name}>
      {children}
    </h1>
  );
}
