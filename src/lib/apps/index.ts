import type { AnyModel } from "../types.ts";
import { coffee } from "./coffee.ts";
import { hotel } from "./hotel.ts";
import { scores } from "./scores.ts";
import { seats } from "./seats.ts";
import { signup } from "./signup.ts";
import { thermostat } from "./thermostat.ts";
import { tip } from "./tip.ts";
import { vending } from "./vending.ts";

// The order is part of every hunt code: a new app goes at the end and changes which hunt a code gives.
export const APPS: readonly AnyModel[] = [coffee, seats, thermostat, tip, vending, scores, hotel, signup];

export function appById(id: string): AnyModel | undefined {
  return APPS.find((app) => app.id === id);
}
