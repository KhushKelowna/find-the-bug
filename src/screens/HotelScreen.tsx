import type { VNode } from "preact";
import type { HotelView } from "../lib/apps/hotel.ts";
import { Btn, Lines, Note, type ScreenProps } from "./parts.tsx";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const LABELS = { free: "", booked: ", night booked", edge: ", picked", inside: ", in your stay" };

export function HotelScreen({ v, send }: ScreenProps<HotelView>): VNode {
  return (
    <>
      <div class="m-calendar">
        {WEEKDAYS.map((d) => (
          <span key={d} class="m-dim" aria-hidden="true">
            {d}
          </span>
        ))}
        {v.days.map(({ day, state }) => (
          <Btn
            key={day}
            id={`day-${day}`}
            send={send}
            label={`${WEEKDAYS[(day - 1) % 7] ?? ""} ${day}${LABELS[state]}`}
            class={`m-day m-day-${state}`}
          >
            {day}
          </Btn>
        ))}
      </div>
      <p class="m-key m-dim">
        <span class="m-day-booked" aria-hidden="true" /> That night is booked
      </p>
      <Note>{v.note}</Note>
      <Lines
        last="strong"
        rows={[
          ["Check-in", v.from],
          ["Check-out", v.to],
          ["Length", v.nights],
          ["Price", v.price],
        ]}
      />
      <Btn id="clear" send={send}>
        Clear dates
      </Btn>
    </>
  );
}
