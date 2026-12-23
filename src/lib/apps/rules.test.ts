import { describe, expect, it } from "vitest";
import { cleanView, send, startSession } from "../session.ts";
import { press, type Action, type AppModel } from "../types.ts";
import { coffee, type CoffeeView } from "./coffee.ts";
import { hotel, type HotelView } from "./hotel.ts";
import { scores, type ScoresView } from "./scores.ts";
import { seats, type SeatsView } from "./seats.ts";
import { signup, type SignupView } from "./signup.ts";
import { thermostat, type ThermostatView } from "./thermostat.ts";
import { tip, type TipView } from "./tip.ts";
import { vending, type VendingView } from "./vending.ts";

/** The clean app after some actions. These tests pin the rules, so a real bug can't hide among the planted ones. */
function after<S, V>(model: AppModel<S, V>, ...acts: Action[]): V {
  return cleanView(acts.reduce(send, startSession(model, 0))) as V;
}

describe("REQ-RULE: the apps keep their own rules when no bug is planted", () => {
  it("coffee 1 and 2: stops at 6 and adds everything up", () => {
    const v: CoffeeView = after(coffee, ...press("cookie-add", 9), ...press("espresso-add"), ...press("latte-add"));
    expect(v.items.map((i) => i.qty)).toEqual([1, 1, 6]);
    expect(v.subtotal).toBe("$20.00");
  });

  it("coffee 3: discounts $20 and not $19", () => {
    expect(after(coffee, ...press("latte-add", 4))).toMatchObject({ bigOrder: "−$2.00", total: "$18.00" });
    const nineteen = [...press("latte-add", 3), ...press("cookie-add", 2)];
    expect(after(coffee, ...nineteen)).toMatchObject({ subtotal: "$19.00", bigOrder: "$0.00" });
  });

  it("coffee 4 and 5: takes the code once and forgets it when emptied", () => {
    expect(after(coffee, ...press("latte-add", 2), ...press("use-code", 3)).total).toBe("$7.00");
    expect(after(coffee, ...press("use-code"), ...press("empty-cart")).code).toBe("$0.00");
  });

  it("seats 1 to 5", () => {
    const four = ["B1", "C1", "C2", "D1"].map((id) => ({ id }));
    expect(after(seats, ...four, { id: "D2" }).picked).toBe("B1, C1, C2, D1");
    expect(after(seats, ...four).total).toBe("$48.00");
    expect(after(seats, ...four, { id: "D1" }).picked).toBe("B1, C1, C2");
    expect(after(seats, { id: "A1" }).total).toBe("$18.00");
    for (const id of ["A3", "B2", "B5", "C4", "D6"]) expect(after(seats, { id }).picked).toBe("None");
    const empty: SeatsView = after(seats, { id: "C1" }, { id: "C1" });
    expect(empty.canBook).toBe(false);
  });

  it("thermostat 1 and 2: stays from 15 to 25 and says what it does", () => {
    expect(after(thermostat, ...press("up", 9))).toMatchObject({ target: "25°C", status: "Heating" });
    expect(after(thermostat, ...press("down", 9))).toMatchObject({ target: "15°C", status: "Cooling" });
    expect(after(thermostat, ...press("down")).status).toBe("Idle");
  });

  it("thermostat 3 to 5: converts, remembers and locks", () => {
    expect(after(thermostat, ...press("up", 4), ...press("unit"))).toMatchObject({ target: "77°F", room: "68°F" });
    expect(after(thermostat, ...press("up", 2), ...press("eco")).target).toBe("17°C");
    expect(after(thermostat, ...press("up", 2), ...press("eco", 2)).target).toBe("23°C");
    const off: ThermostatView = after(thermostat, ...press("power"), ...press("up"), ...press("down", 2));
    expect(off).toMatchObject({ target: "21°C", status: "Off" });
    expect(after(thermostat, ...press("eco"), ...press("up")).target).toBe("17°C");
  });

  it("tip 1 to 5", () => {
    expect(["tip-0", "tip-10", "tip-15", "tip-20"].map((id) => after(tip, { id }).tip)).toEqual([
      "$0.00",
      "$4.00",
      "$6.00",
      "$8.00",
    ]);
    expect(after(tip, ...press("people-add")).share).toBe("$15.34");
    expect(after(tip, ...press("people-remove", 5)).people).toBe("1");
    expect(after(tip, ...press("people-add", 12)).people).toBe("8");
    const whole: TipView = after(tip, ...press("tip-10"), ...press("round-up"));
    expect(whole.share).toBe("$22.00");
    expect(after(tip, ...press("people-add"), ...press("round-up")).share).toBe("$16.00");
  });

  it("vending 1 to 5", () => {
    expect(after(vending, ...press("coin-200"), ...press("buy-soda")).tray).toBe("Soda");
    expect(after(vending, ...press("coin-200", 2), ...press("buy-chips")).tray).toBe("Chips and $2.75 change");
    const gum = [...press("coin-100"), ...press("buy-gum")];
    const twice: VendingView = after(vending, ...gum, ...gum);
    expect(twice).toMatchObject({ screen: "Gum is sold out", credit: "$1.00" });
    expect(after(vending, ...press("coin-200"), ...press("coin-25"), ...press("cancel")).tray).toBe("$2.25 back");
    expect(after(vending, ...press("coin-200", 3)).credit).toBe("$4.00");
    expect(after(vending, ...press("coin-200", 2), ...press("coin-100")).credit).toBe("$5.00");
  });

  it("scores 1 to 5", () => {
    const byScore: ScoresView = after(scores, ...press("sort-score"));
    expect(byScore.rows.map((r) => `${r.rank} ${r.name}`)).toEqual(["1 bo", "2 Rosa", "3 Ana", "3 Mara", "5 eve", "6 Theo"]);
    expect(after(scores, ...press("sort-name")).rows.map((r) => r.name)).toEqual(["Ana", "bo", "eve", "Mara", "Rosa", "Theo"]);
    expect(after(scores, { id: "search", value: "OS" }).rows.map((r) => r.name)).toEqual(["Rosa"]);
    for (const id of ["sort-score", "sort-name"]) {
      const once = after(scores, { id }).rows.map((r) => r.name);
      expect(after(scores, { id }, { id }).rows.map((r) => r.name)).toEqual(once.toReversed());
    }
  });

  it("hotel 1 to 5", () => {
    const stay = (from: number, to: number): HotelView => after(hotel, { id: `day-${from}` }, { id: `day-${to}` });
    expect(stay(1, 5)).toMatchObject({ nights: "4 nights", price: "$400.00" });
    expect(stay(4, 8)).toMatchObject({ nights: "4 nights", price: "$500.00" });
    expect(stay(9, 10).nights).toBe("1 night");
    expect(stay(9, 11).to).toBe("–");
    expect(stay(19, 26).nights).toBe("7 nights");
    expect(stay(19, 27).to).toBe("–");
    expect(stay(15, 13)).toMatchObject({ from: "Day 13", to: "–" });
    expect(after(hotel, { id: "day-1" }, { id: "day-3" }, { id: "day-20" })).toMatchObject({ from: "Day 20", to: "–" });
  });

  it("signup 1 to 5", () => {
    const attempt = (username: string, password: string, confirm = password): SignupView =>
      after(
        signup,
        { id: "username", value: username },
        { id: "password", value: password },
        { id: "confirm", value: confirm },
        { id: "create" },
      );
    for (const name of ["abc", "abcdefghijkl"]) expect(attempt(name, "leaf4242").welcome).toBe(`Welcome, ${name}!`);
    for (const name of ["ab", "abcdefghijklm", "bee tle", "bee-tle"]) expect(attempt(name, "leaf4242").welcome).toBe("");
    expect(attempt("abc", "leaf424").welcome).toBe("");
    expect(attempt("abc", "leafgreen").welcome).toBe("");
    expect(attempt("abc", "leafgreen7").welcome).toBe("Welcome, abc!");
    expect(attempt("abc", "leaf4242", "Leaf4242").welcome).toBe("");
    const fixed: SignupView = after(signup, { id: "create" }, { id: "example" }, { id: "create" });
    expect(fixed.fields.map((f) => f.error)).toEqual(["", "", ""]);
  });
});
