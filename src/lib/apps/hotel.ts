import { money, plural } from "../format.ts";
import { press, type AppModel } from "../types.ts";

// A 28-day month that starts on a Monday, so day 5 is a Friday and day 7 a Sunday.
const DAYS = Array.from({ length: 28 }, (_, i) => i + 1);
const BOOKED = [10, 18];
const MAX_NIGHTS = 7;
const weekday = (day: number) => (day - 1) % 7; // 0 = Monday

export interface HotelState {
  from: number | null;
  to: number | null;
  note: string;
}

export interface HotelView {
  days: { day: number; state: "free" | "booked" | "edge" | "inside" }[];
  from: string;
  to: string;
  nights: string;
  price: string;
  note: string;
}

export const hotel: AppModel<HotelState, HotelView> = {
  id: "hotel",
  name: "Night Desk",
  tagline: "Book a room: press a check-in day, then a check-out day.",
  rules: [
    "Nights run from check-in to check-out. The 1st to the 3rd is 2 nights.",
    "Friday and Saturday nights cost $150. Other nights cost $100.",
    "A stay can’t include a booked night.",
    "A stay is 1 to 7 nights.",
    "Pressing a day before check-in, or any day once a stay is set, starts a new stay there.",
  ],
  bugs: [
    {
      rule: 1,
      latin: "Nox adiecta",
      level: 2,
      tell: "Stays longer than 3 nights were counted one night too long.",
      technique: "Try short and long. Count on your fingers.",
      steps: [
        { say: "Check in on the 1st.", acts: press("day-1") },
        { say: "Check out on the 5th. That’s 4 nights.", acts: press("day-5") },
      ],
    },
    {
      rule: 2,
      latin: "Dominica cara",
      level: 3,
      tell: "Sunday night was charged as a weekend night.",
      technique: "Test the edges of a group: Thursday, Friday, Saturday, Sunday.",
      steps: [
        { say: "Check in on Sunday the 7th.", acts: press("day-7") },
        { say: "Check out on Monday the 8th.", acts: press("day-8") },
      ],
    },
    {
      rule: 3,
      latin: "Hospes duplex",
      level: 2,
      tell: "The stay ran straight over a booked night.",
      technique: "Check the middle of a range, not only its ends.",
      steps: [
        { say: "Check in on the 9th.", acts: press("day-9") },
        { say: "Check out on the 12th, across the booked 10th.", acts: press("day-12") },
      ],
    },
    {
      rule: 4,
      latin: "Octava nox",
      level: 2,
      tell: "It accepted 8 nights.",
      technique: "Test the limit, then one past it.",
      steps: [
        { say: "Check in on the 19th.", acts: press("day-19") },
        { say: "Check out on the 27th. That’s 8 nights.", acts: press("day-27") },
      ],
    },
    {
      rule: 5,
      latin: "Tempus retrogradum",
      level: 1,
      tell: "You checked out before you checked in.",
      technique: "Do things in the wrong order.",
      steps: [
        { say: "Check in on the 15th.", acts: press("day-15") },
        { say: "Press the 13th.", acts: press("day-13") },
      ],
    },
  ],
  init: () => ({ from: null, to: null, note: "Pick a check-in day." }),
  step(s, a, bug) {
    if (a.id === "clear") return { from: null, to: null, note: "Pick a check-in day." };
    const day = DAYS.find((d) => a.id === `day-${d}`);
    if (day === undefined) return s;
    const backwards = s.from !== null && day < s.from;
    if (bug === 5 && s.from !== null && s.to === null && backwards) return { ...s, to: day, note: "Stay set." };
    if (s.from === null || s.to !== null || backwards) {
      if (BOOKED.includes(day)) return { ...s, note: `The night of the ${day}th is booked.` };
      return { from: day, to: null, note: "Now pick a check-out day." };
    }
    const nights = day - s.from;
    const from = s.from;
    if (nights < 1) return { ...s, note: "Stay at least 1 night." };
    if (nights > (bug === 4 ? MAX_NIGHTS + 1 : MAX_NIGHTS)) return { ...s, note: "7 nights is the most." };
    if (bug !== 3 && BOOKED.some((b) => b >= from && b < day)) {
      return { ...s, note: "That stay includes a booked night." };
    }
    return { ...s, to: day, note: "Stay set." };
  },
  view(s, bug) {
    const { from, to } = s;
    const nights = from !== null && to !== null ? to - from : 0;
    const counted = bug === 1 && nights > 3 ? nights + 1 : nights;
    let price = 0;
    if (from !== null && to !== null) {
      for (let day = from; day < to; day++) {
        const d = weekday(day);
        price += d === 4 || d === 5 || (bug === 2 && d === 6) ? 15000 : 10000;
      }
    }
    return {
      days: DAYS.map((day) => {
        if (day === from || day === to) return { day, state: "edge" };
        if (from !== null && to !== null && day > from && day < to) return { day, state: "inside" };
        return { day, state: BOOKED.includes(day) ? "booked" : "free" };
      }),
      from: from === null ? "–" : `Day ${from}`,
      to: to === null ? "–" : `Day ${to}`,
      nights: plural(counted, "night").replace("-", "−"),
      price: money(price),
      note: s.note,
    };
  },
  moves: () => [...DAYS.map((day) => ({ id: `day-${day}` })), { id: "clear" }],
};
