import type { VNode } from "preact";
import type { CoffeeView } from "../lib/apps/coffee.ts";
import { Btn, Lines, Note, type ScreenProps } from "./parts.tsx";

export function CoffeeScreen({ v, send }: ScreenProps<CoffeeView>): VNode {
  return (
    <>
      <ul class="m-menu">
        {v.items.map((item) => (
          <li key={item.id}>
            <span class="m-grow">
              <b>{item.name}</b> <span class="m-dim">{item.price}</span>
            </span>
            <Btn id={`${item.id}-remove`} send={send} label={`Remove one ${item.name}`} locked={!item.canRemove}>
              −
            </Btn>
            <output class="m-qty" aria-label={`${item.name} quantity`}>
              {item.qty}
            </output>
            <Btn id={`${item.id}-add`} send={send} label={`Add one ${item.name}`} locked={!item.canAdd}>
              +
            </Btn>
          </li>
        ))}
      </ul>
      <div class="m-row">
        <Btn id="use-code" send={send}>
          Use code BEANS
        </Btn>
        <Btn id="empty-cart" send={send}>
          Empty cart
        </Btn>
      </div>
      <Note>{v.note}</Note>
      <Lines
        last="strong"
        rows={[
          ["Subtotal", v.subtotal],
          ["10% off big orders", v.bigOrder],
          ["Code BEANS", v.code],
          ["Total", v.total],
        ]}
      />
    </>
  );
}
