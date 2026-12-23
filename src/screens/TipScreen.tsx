import type { VNode } from "preact";
import type { TipView } from "../lib/apps/tip.ts";
import { Btn, Lines, type ScreenProps } from "./parts.tsx";

export function TipScreen({ v, send }: ScreenProps<TipView>): VNode {
  return (
    <>
      <div class="m-field" role="group" aria-label="Bill">
        <span class="m-dim">Bill</span>
        <div class="m-row m-spread">
          <Btn id="bill-less-10" send={send} label="Take $10 off the bill">
            −10
          </Btn>
          <Btn id="bill-less-1" send={send} label="Take $1 off the bill">
            −1
          </Btn>
          <output class="m-big m-big-s" aria-label="Bill">
            {v.bill}
          </output>
          <Btn id="bill-more-1" send={send} label="Add $1 to the bill">
            +1
          </Btn>
          <Btn id="bill-more-10" send={send} label="Add $10 to the bill">
            +10
          </Btn>
        </div>
      </div>
      <div class="m-field" role="group" aria-label="Tip">
        <span class="m-dim">Tip</span>
        <div class="m-row m-fill">
          {v.tips.map((t) => (
            <Btn key={t.id} id={t.id} send={send} on={t.on}>
              {t.label}
            </Btn>
          ))}
        </div>
      </div>
      <div class="m-row m-spread">
        <span class="m-dim">People</span>
        <div class="m-row">
          <Btn id="people-remove" send={send} label="One person fewer">
            −
          </Btn>
          <output class="m-qty" aria-label="People">
            {v.people}
          </output>
          <Btn id="people-add" send={send} label="One person more">
            +
          </Btn>
        </div>
        <Btn id="round-up" send={send} on={v.roundUp}>
          Round up
        </Btn>
      </div>
      <Lines
        last="strong"
        rows={[
          ["Tip", v.tip],
          ["Bill plus tip", v.total],
          ["Each person pays", v.share],
        ]}
      />
    </>
  );
}
