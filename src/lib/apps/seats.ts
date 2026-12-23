import { money } from "../format.ts";
import { press, type AppModel } from "../types.ts";

const ROWS = ["A", "B", "C", "D"] as const;
const COLUMNS = [1, 2, 3, 4, 5, 6] as const;
const SEATS = ROWS.flatMap((row) => COLUMNS.map((column) => `${row}${column}`));
const TAKEN = ["A3", "B2", "B5", "C4", "D6"];
const MAX = 4;

export interface SeatsState {
  taken: string[];
  picked: string[];
  touched: boolean;
  note: string;
}

export interface SeatsView {
  rows: { row: string; seats: { id: string; state: "free" | "taken" | "picked" }[] }[];
  picked: string;
  total: string;
  canBook: boolean;
  note: string;
}

export const seats: AppModel<SeatsState, SeatsView> = {
  id: "seats",
  name: "Front Row",
  tagline: "Pick your seats for the late show.",
  rules: [
    "You can pick up to 4 seats.",
    "Taken seats can’t be picked.",
    "Pressing a picked seat lets it go.",
    "Row A seats cost $18. Seats in every other row cost $12.",
    "Book works only while at least one seat is picked.",
  ],
  bugs: [
    {
      rule: 1,
      latin: "Quinta sedes",
      level: 1,
      tell: "It let you pick a fifth seat.",
      technique: "Test the limit, then one past it.",
      steps: [
        { say: "Pick B1, C1, C2, D1.", acts: ["B1", "C1", "C2", "D1"].map((id) => ({ id })) },
        { say: "Pick a fifth seat, D2.", acts: press("D2") },
      ],
    },
    {
      rule: 2,
      latin: "Usurpator ultimus",
      level: 3,
      tell: "Seat D6 was taken, and you could still pick it.",
      technique: "Check each one. A rule can hold for four seats and fail on the fifth.",
      steps: [{ say: "Press the taken seat D6.", acts: press("D6") }],
    },
    {
      rule: 3,
      latin: "Tenax quaternarius",
      level: 3,
      tell: "Once four seats were picked, none could be let go.",
      technique: "Repeat a check when the app is full. The state changes what works.",
      steps: [
        { say: "Pick B1, C1, C2, D1.", acts: ["B1", "C1", "C2", "D1"].map((id) => ({ id })) },
        { say: "Press D1 again.", acts: press("D1") },
      ],
    },
    {
      rule: 4,
      latin: "Pretium posterius",
      level: 2,
      tell: "The back row was charged at the front row’s price.",
      technique: "Try one from every group. “Every other row” is three rows.",
      steps: [{ say: "Pick D1.", acts: press("D1") }],
    },
    {
      rule: 5,
      latin: "Vacua reservata",
      level: 2,
      tell: "Book stayed on after the last seat was let go.",
      technique: "Go there and back. Undo what you did and check again.",
      steps: [
        { say: "Pick C1.", acts: press("C1") },
        { say: "Let C1 go.", acts: press("C1") },
      ],
    },
  ],
  init: () => ({ taken: TAKEN, picked: [], touched: false, note: "Pick a seat." }),
  step(s, a, bug) {
    const canBook = bug === 5 ? s.touched : s.picked.length > 0;
    if (a.id === "book") {
      if (!canBook) return s;
      return {
        taken: [...s.taken, ...s.picked],
        picked: [],
        touched: false,
        note: s.picked.length > 0 ? `Booked ${s.picked.join(", ")}. Enjoy the show!` : "Booked nothing. Enjoy the show!",
      };
    }
    if (!SEATS.includes(a.id)) return s;
    if (s.picked.includes(a.id)) {
      if (bug === 3 && s.picked.length >= MAX) return s;
      return { ...s, picked: s.picked.filter((id) => id !== a.id), note: `${a.id} let go.` };
    }
    if (s.taken.includes(a.id) && !(bug === 2 && a.id === "D6")) return { ...s, note: `${a.id} is taken.` };
    if (s.picked.length >= (bug === 1 ? MAX + 1 : MAX)) return { ...s, note: "That’s the most you can pick." };
    return { ...s, picked: [...s.picked, a.id], touched: true, note: `${a.id} picked.` };
  },
  view(s, bug) {
    const price = (id: string) => (id.startsWith("A") || (bug === 4 && id.startsWith("D")) ? 1800 : 1200);
    return {
      rows: ROWS.map((row) => ({
        row,
        seats: COLUMNS.map((column) => {
          const id = `${row}${column}`;
          return { id, state: s.picked.includes(id) ? "picked" : s.taken.includes(id) ? "taken" : "free" };
        }),
      })),
      picked: s.picked.length > 0 ? s.picked.join(", ") : "None",
      total: money(s.picked.reduce((sum, id) => sum + price(id), 0)),
      canBook: bug === 5 ? s.touched : s.picked.length > 0,
      note: s.note,
    };
  },
  moves: () => [...SEATS.map((id) => ({ id })), { id: "book" }],
};
