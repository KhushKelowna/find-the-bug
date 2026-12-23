import type { VNode } from "preact";
import { useLayoutEffect, useRef } from "preact/hooks";
import type { Bug, AnyModel } from "../lib/types.ts";
import { buggyView, cleanView, replay } from "../lib/session.ts";
import { screenFor } from "../screens/index.ts";

const nothing = () => undefined;

/** Outlines the smallest parts that differ between two renders of the same screen. */
function markDifferences(a: Element, b: Element): void {
  const same = (x: Element, y: Element) =>
    x.outerHTML === y.outerHTML &&
    !(x instanceof HTMLInputElement && y instanceof HTMLInputElement && x.value !== y.value);
  if (same(a, b)) return;
  const [left, right] = [[...a.children], [...b.children]];
  const differs = left.length === right.length && left.some((child, i) => right[i] && !same(child, right[i]));
  if (differs && !(a instanceof SVGElement)) {
    left.forEach((child, i) => {
      if (right[i]) markDifferences(child, right[i]);
    });
  } else {
    a.classList.add("differs");
    b.classList.add("differs");
  }
}

/** REQ-HUNT-006: the end state of the bug's steps in the buggy app and in the clean one. */
export function Compare({ model, bug }: { model: AnyModel; bug: Bug }): VNode {
  const did = useRef<HTMLDivElement>(null);
  const should = useRef<HTMLDivElement>(null);
  const session = replay(model, bug);
  const Screen = screenFor(model.id);
  useLayoutEffect(() => {
    if (did.current && should.current) markDifferences(did.current, should.current);
  }, []);
  return (
    <div class="compare">
      <figure>
        <figcaption>What it did</figcaption>
        <div class={`mini mini-${model.id}`} inert ref={did}>
          <Screen v={buggyView(session)} send={nothing} />
        </div>
      </figure>
      <figure>
        <figcaption>What it should do</figcaption>
        <div class={`mini mini-${model.id}`} inert ref={should}>
          <Screen v={cleanView(session)} send={nothing} />
        </div>
      </figure>
    </div>
  );
}
