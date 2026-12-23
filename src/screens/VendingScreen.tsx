import type { VNode } from "preact";
import type { VendingView } from "../lib/apps/vending.ts";
import { Btn, type ScreenProps } from "./parts.tsx";

const ICONS = {
  chips: "M12 8l6-3 6 3 6-3 6 3-2 16 2 16-6-3-6 3-6-3-6 3 2-16z",
  gum: "M6 18h36v14H6z M14 18v14 M34 18v14",
  soda: "M15 8h18l3 5v24l-3 5H15l-3-5V13z M12 18h24 M12 32h24",
};

export function VendingScreen({ v, send }: ScreenProps<VendingView>): VNode {
  return (
    <>
      <div class="m-snacks">
        {v.snacks.map((s) => (
          <Btn
            key={s.id}
            id={`buy-${s.id}`}
            send={send}
            locked={s.soldOut}
            class="m-snack"
          >
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <path d={ICONS[s.id]} />
            </svg>
            <b>{s.name}</b>{" "}
            <span>{s.price}</span>{" "}
            <span class="m-dim">{s.left}</span>
          </Btn>
        ))}
      </div>
      <div class="m-lcd">
        <span role="status">{v.screen}</span>
        <output aria-label="Money in the machine">{v.credit}</output>
      </div>
      <div class="m-row m-fill">
        {v.coins.map((c) => (
          <Btn key={c.id} id={c.id} send={send} label={`Put in ${c.label}`} class="m-coin">
            {c.label}
          </Btn>
        ))}
        <Btn id="cancel" send={send}>
          Cancel
        </Btn>
      </div>
      <p class="m-tray">
        <span class="m-dim">Tray</span> <output aria-label="Tray">{v.tray}</output>
      </p>
    </>
  );
}
