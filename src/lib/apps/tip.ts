import { money } from "../format.ts";
import { press, type AppModel } from "../types.ts";

const TIPS = [0, 10, 15, 20] as const;
const MAX_BILL = 50000;

export interface TipState {
  bill: number;
  percent: number;
  /** The last tip that wasn't None. */
  lastPercent: number;
  people: number;
  roundUp: boolean;
}

export interface TipView {
  bill: string;
  tips: { id: string; label: string; on: boolean }[];
  people: string;
  roundUp: boolean;
  tip: string;
  total: string;
  share: string;
}

export const tip: AppModel<TipState, TipView> = {
  id: "tip",
  name: "Fair Share",
  tagline: "Split the bill and stay friends.",
  rules: [
    "The tip is the chosen percent of the bill. 10% of $40 is $4.",
    "None means no tip.",
    "Each person pays bill plus tip, split evenly, rounded up to the cent.",
    "You can split between 1 and 8 people.",
    "Round up lifts each share to the next whole dollar. A share that’s already whole stays.",
  ],
  bugs: [
    {
      rule: 1,
      latin: "Vicesima avara",
      level: 1,
      tell: "The 20% button added 25%.",
      technique: "Try every option. Each button is its own test.",
      steps: [{ say: "Pick 20% on the $40 bill. It should be $8.", acts: press("tip-20") }],
    },
    {
      rule: 2,
      latin: "Nihil simulans",
      level: 1,
      tell: "None was selected and the old tip was still added.",
      technique: "Check “nothing” as a real choice.",
      steps: [{ say: "Pick None.", acts: press("tip-0") }],
    },
    {
      rule: 3,
      latin: "Trias oblita",
      level: 3,
      tell: "With three or more people, the tip dropped out of each share.",
      technique: "Do the sum yourself for one, two and many.",
      steps: [{ say: "Split between 3 people.", acts: press("people-add") }],
    },
    {
      rule: 4,
      latin: "Divisor nullus",
      level: 1,
      tell: "It split the bill between nobody.",
      technique: "Always try zero.",
      steps: [{ say: "Take people down to 0.", acts: press("people-remove", 2) }],
    },
    {
      rule: 5,
      latin: "Rotunda superflua",
      level: 2,
      tell: "A share of exactly $22 was rounded up to $23.",
      technique: "Feed a rounding rule a number that’s already round.",
      steps: [
        { say: "Pick 10%, so each share is exactly $22.", acts: press("tip-10") },
        { say: "Turn on Round up.", acts: press("round-up") },
      ],
    },
  ],
  init: () => ({ bill: 4000, percent: 15, lastPercent: 15, people: 2, roundUp: false }),
  step(s, a, bug) {
    const bill = { "bill-less-10": -1000, "bill-less-1": -100, "bill-more-1": 100, "bill-more-10": 1000 }[a.id];
    if (bill !== undefined) return { ...s, bill: Math.min(MAX_BILL, Math.max(100, s.bill + bill)) };
    const percent = TIPS.find((t) => a.id === `tip-${t}`);
    if (percent !== undefined) return { ...s, percent, lastPercent: percent === 0 ? s.lastPercent : percent };
    if (a.id === "people-add") return s.people < 8 ? { ...s, people: s.people + 1 } : s;
    if (a.id === "people-remove") return s.people > (bug === 4 ? 0 : 1) ? { ...s, people: s.people - 1 } : s;
    if (a.id === "round-up") return { ...s, roundUp: !s.roundUp };
    return s;
  },
  view(s, bug) {
    let percent = s.percent;
    if (bug === 1 && percent === 20) percent = 25;
    if (bug === 2 && percent === 0) percent = s.lastPercent;
    const tipCents = (s.bill * percent) / 100;
    const total = s.bill + tipCents;
    const shared = bug === 3 && s.people >= 3 ? s.bill : total;
    let share = Math.ceil(shared / s.people);
    if (s.roundUp) share = bug === 5 ? (Math.floor(share / 100) + 1) * 100 : Math.ceil(share / 100) * 100;
    return {
      bill: money(s.bill),
      tips: TIPS.map((t) => ({ id: `tip-${t}`, label: t === 0 ? "None" : `${t}%`, on: s.percent === t })),
      people: String(s.people),
      roundUp: s.roundUp,
      tip: money(tipCents),
      total: money(total),
      share: money(share),
    };
  },
  moves: () => [
    ...["bill-less-10", "bill-less-1", "bill-more-1", "bill-more-10"].map((id) => ({ id })),
    ...TIPS.map((t) => ({ id: `tip-${t}` })),
    { id: "people-add" },
    { id: "people-remove" },
    { id: "round-up" },
  ],
};
