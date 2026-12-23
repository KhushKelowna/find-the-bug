import type { VNode } from "preact";
import type { SeatsView } from "../lib/apps/seats.ts";
import { Btn, Lines, Note, type ScreenProps } from "./parts.tsx";

export function SeatsScreen({ v, send }: ScreenProps<SeatsView>): VNode {
  return (
    <>
      <p class="m-stage">Screen</p>
      <div class="m-seats">
        {v.rows.map(({ row, seats }) => (
          <div key={row} class="m-seat-row" role="group" aria-label={`Row ${row}`}>
            {seats.map((seat) => (
              <Btn
                key={seat.id}
                id={seat.id}
                send={send}
                label={`${seat.id}, ${seat.state}`}
                class={`m-seat m-seat-${seat.state}`}
                locked={seat.state === "taken"}
              >
                {seat.state === "taken" ? "×" : seat.id}
              </Btn>
            ))}
          </div>
        ))}
      </div>
      <Note>{v.note}</Note>
      <Lines
        last="strong"
        rows={[
          ["Seats", v.picked],
          ["Total", v.total],
        ]}
      />
      <Btn id="book" send={send} locked={!v.canBook} class="m-primary">
        Book
      </Btn>
    </>
  );
}
