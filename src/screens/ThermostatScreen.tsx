import type { VNode } from "preact";
import type { ThermostatView } from "../lib/apps/thermostat.ts";
import { Btn, type ScreenProps } from "./parts.tsx";

export function ThermostatScreen({ v, send }: ScreenProps<ThermostatView>): VNode {
  const angle = -120 + 240 * v.dial;
  return (
    <>
      <div class={`m-dial m-dial-${v.status.toLowerCase()}`}>
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <path class="m-dial-track" d="M30.7 140 A80 80 0 1 1 169.3 140" />
          <g transform={`rotate(${angle} 100 100)`}>
            <line class="m-dial-needle" x1="100" y1="10" x2="100" y2="32" />
          </g>
        </svg>
        <div class="m-dial-text">
          <span class="m-dim">Target</span>
          <output class="m-big" aria-label="Target">
            {v.target}
          </output>
          <span role="status">{v.status}</span>
          <span class="m-dim">Room {v.room}</span>
        </div>
      </div>
      <div class="m-row m-center">
        <Btn id="down" send={send} label="Lower the target" locked={v.locked.down} class="m-round">
          −
        </Btn>
        <Btn id="up" send={send} label="Raise the target" locked={v.locked.up} class="m-round">
          +
        </Btn>
      </div>
      <div class="m-row m-center">
        <Btn id="eco" send={send} on={v.eco} locked={!v.power}>
          Eco
        </Btn>
        <Btn id="unit" send={send}>
          Show °{v.unit === "C" ? "F" : "C"}
        </Btn>
        <Btn id="power" send={send} on={v.power}>
          Power
        </Btn>
      </div>
    </>
  );
}
