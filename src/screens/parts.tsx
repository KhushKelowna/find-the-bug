import type { ComponentChildren, VNode } from "preact";

export type Send = (id: string, value?: string) => void;

export interface ScreenProps<V> {
  v: V;
  send: Send;
}

/**
 * A mini app's button. A locked one only looks locked: it can still be pressed, because pressing what
 * should be dead is a fair test.
 */
export function Btn(props: {
  id: string;
  send: Send;
  children: ComponentChildren;
  label?: string;
  locked?: boolean;
  on?: boolean;
  class?: string;
}): VNode {
  return (
    <button
      type="button"
      class={`m-btn ${props.class ?? ""}`}
      data-testid={props.id}
      aria-label={props.label}
      aria-disabled={props.locked ? "true" : undefined}
      aria-pressed={props.on}
      onClick={() => {
        props.send(props.id);
      }}
    >
      {props.children}
    </button>
  );
}

/** Label and value lines, such as a receipt. */
export function Lines(props: { rows: [string, string][]; last?: "strong" }): VNode {
  return (
    <dl class={`m-lines ${props.last === "strong" ? "m-lines-total" : ""}`}>
      {props.rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Note(props: { children: ComponentChildren }): VNode {
  return (
    <p class="m-note" role="status">
      {props.children}
    </p>
  );
}
