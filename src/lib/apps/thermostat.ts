import { press, type AppModel } from "../types.ts";

const ROOM = 20;
const MIN = 15;
const MAX = 25;
const START = 21;
const ECO = 17;

export interface ThermostatState {
  target: number;
  before: number;
  eco: boolean;
  power: boolean;
  unit: "C" | "F";
}

export interface ThermostatView {
  target: string;
  room: string;
  status: "Heating" | "Cooling" | "Idle" | "Off";
  /** 0 to 1, where the needle sits. */
  dial: number;
  eco: boolean;
  power: boolean;
  unit: "C" | "F";
  locked: { up: boolean; down: boolean };
}

export const thermostat: AppModel<ThermostatState, ThermostatView> = {
  id: "thermostat",
  name: "Snug",
  tagline: "A thermostat for a room that sits at 20 °C.",
  rules: [
    "The target goes from 15 °C to 25 °C.",
    "It heats when the target is above the room, cools when it’s below, and idles when they match.",
    "°F shows the same temperatures converted: 20 °C is 68 °F, 25 °C is 77 °F.",
    "Eco sets 17 °C. Turning Eco off brings back your old target.",
    "− and + do nothing while Eco is on or the power is off.",
  ],
  bugs: [
    {
      rule: 1,
      latin: "Calor ultra",
      level: 1,
      tell: "The target went up to 26 °C.",
      technique: "Push a range to both ends and one step further.",
      steps: [{ say: "Press + five times.", acts: press("up", 5) }],
    },
    {
      rule: 2,
      latin: "Aequator confusus",
      level: 1,
      tell: "It kept heating when the target matched the room.",
      technique: "Above, below and equal are three tests, not two.",
      steps: [{ say: "Press − once, so the target is 20 °C.", acts: press("down") }],
    },
    {
      rule: 3,
      latin: "Fahrenheita falsa",
      level: 3,
      tell: "Each °C counted as one °F, so the target was wrong everywhere except 20 °C.",
      technique: "Check a second point. One matching value can be luck.",
      steps: [
        { say: "Press + until the target is 25 °C.", acts: press("up", 4) },
        { say: "Switch to °F. It should be 77.", acts: press("unit") },
      ],
    },
    {
      rule: 4,
      latin: "Memoria brevis",
      level: 2,
      tell: "Leaving Eco went back to 21 °C, not to your target.",
      technique: "Change the starting value first. Defaults hide memory bugs.",
      steps: [
        { say: "Press + twice, to 23 °C.", acts: press("up", 2) },
        { say: "Turn Eco on, then off.", acts: press("eco", 2) },
      ],
    },
    {
      rule: 5,
      latin: "Nocturna activa",
      level: 2,
      tell: "The + button still worked with the power off.",
      technique: "Press what should be dead.",
      steps: [
        { say: "Turn the power off.", acts: press("power") },
        { say: "Press +.", acts: press("up") },
      ],
    },
  ],
  init: () => ({ target: START, before: START, eco: false, power: true, unit: "C" }),
  step(s, a, bug) {
    const locked = s.eco || !s.power;
    switch (a.id) {
      case "up": {
        const works = !locked || (bug === 5 && !s.power);
        return works && s.target < (bug === 1 ? MAX + 1 : MAX) ? { ...s, target: s.target + 1 } : s;
      }
      case "down":
        return !locked && s.target > MIN ? { ...s, target: s.target - 1 } : s;
      case "eco":
        if (!s.power) return s;
        if (s.eco) return { ...s, eco: false, target: bug === 4 ? START : s.before };
        return { ...s, eco: true, before: s.target, target: ECO };
      case "power":
        return { ...s, power: !s.power };
      case "unit":
        return { ...s, unit: s.unit === "C" ? "F" : "C" };
      default:
        return s;
    }
  },
  view(s, bug) {
    const show = (celsius: number, isTarget: boolean) => {
      if (s.unit === "C") return `${celsius}°C`;
      if (bug === 3 && isTarget) return `${68 + (celsius - ROOM)}°F`;
      return `${Math.round((celsius * 9) / 5 + 32)}°F`;
    };
    const idle = bug === 2 ? "Heating" : "Idle";
    const running = s.target > ROOM ? "Heating" : s.target < ROOM ? "Cooling" : idle;
    const locked = s.eco || !s.power;
    return {
      target: show(s.target, true),
      room: show(ROOM, false),
      status: s.power ? running : "Off",
      dial: (s.target - MIN) / (MAX - MIN),
      eco: s.eco,
      power: s.power,
      unit: s.unit,
      // Rule 5's bug must be found by pressing, so the button looks locked either way.
      locked: { up: locked, down: locked },
    };
  },
  moves: () => ["up", "down", "eco", "power", "unit"].map((id) => ({ id })),
};
