import { money } from "../format.ts";
import { press, type AppModel } from "../types.ts";

const COINS = [
  { id: "coin-25", label: "25¢", value: 25 },
  { id: "coin-100", label: "$1", value: 100 },
  { id: "coin-200", label: "$2", value: 200 },
] as const;
const SNACKS = [
  { id: "chips", name: "Chips", price: 125, stock: 4 },
  { id: "gum", name: "Gum", price: 100, stock: 1 },
  { id: "soda", name: "Soda", price: 200, stock: 3 },
] as const;
type SnackId = (typeof SNACKS)[number]["id"];
const LIMIT = 500;

export interface VendingState {
  credit: number;
  coins: number[];
  stock: Record<SnackId, number>;
  screen: string;
  tray: string;
}

export interface VendingView {
  credit: string;
  screen: string;
  tray: string;
  coins: { id: string; label: string }[];
  snacks: { id: SnackId; name: string; price: string; left: string; soldOut: boolean }[];
}

export const vending: AppModel<VendingState, VendingView> = {
  id: "vending",
  name: "Snack-O-Matic",
  tagline: "Coins in, snacks out, change back.",
  rules: [
    "You can buy a snack once you’ve paid its price or more.",
    "Change is what you paid minus the price.",
    "Sold-out snacks can’t be bought.",
    "Cancel gives back all the money you put in.",
    "The machine holds up to $5. A coin that would go over drops back out.",
  ],
  bugs: [
    {
      rule: 1,
      latin: "Moneta recusata",
      level: 2,
      tell: "Paying the exact price wasn’t enough.",
      technique: "Pay the exact amount. Extra money hides this one.",
      steps: [
        { say: "Put in $2.", acts: press("coin-200") },
        { say: "Buy the $2 soda.", acts: press("buy-soda") },
      ],
    },
    {
      rule: 2,
      latin: "Avaritia mechanica",
      level: 2,
      tell: "The machine never gave back more than $1.",
      technique: "Try a big difference as well as a small one, and do the sum yourself.",
      steps: [
        { say: "Put in $4.", acts: press("coin-200", 2) },
        { say: "Buy the $2 soda.", acts: press("buy-soda") },
      ],
    },
    {
      rule: 3,
      latin: "Phantasma gummi",
      level: 1,
      tell: "It sold gum it didn’t have.",
      technique: "Use up the last one, then ask for another.",
      steps: [
        { say: "Buy the last gum.", acts: [...press("coin-200"), ...press("buy-gum")] },
        { say: "Pay and buy gum again.", acts: [...press("coin-200"), ...press("buy-gum")] },
      ],
    },
    {
      rule: 4,
      latin: "Ultima sola",
      level: 2,
      tell: "Cancel only gave back the last coin.",
      technique: "Test with several, not just one. One coin looks fine.",
      steps: [
        { say: "Put in $2, then $1.", acts: [...press("coin-200"), ...press("coin-100")] },
        { say: "Cancel.", acts: press("cancel") },
      ],
    },
    {
      rule: 5,
      latin: "Gula nummorum",
      level: 3,
      tell: "A $2 coin took it past $5.",
      technique: "Jump over the limit as well as walking up to it.",
      steps: [{ say: "Put in three $2 coins.", acts: press("coin-200", 3) }],
    },
  ],
  init: () => ({
    credit: 0,
    coins: [],
    stock: { chips: 4, gum: 1, soda: 3 },
    screen: "Insert coins",
    tray: "Empty",
  }),
  step(s, a, bug) {
    const coin = COINS.find((c) => c.id === a.id);
    if (coin) {
      const fits = bug === 5 ? s.credit < LIMIT : s.credit + coin.value <= LIMIT;
      if (!fits) return { ...s, screen: "Machine is full", tray: `Your ${coin.label} coin` };
      return {
        ...s,
        credit: s.credit + coin.value,
        coins: [...s.coins, coin.value],
        screen: "Pick a snack",
        tray: "Empty",
      };
    }
    if (a.id === "cancel") {
      if (s.credit === 0) return { ...s, screen: "Insert coins", tray: "Empty" };
      const back = bug === 4 ? (s.coins.at(-1) ?? 0) : s.credit;
      return { ...s, credit: 0, coins: [], screen: "Cancelled", tray: `${money(back)} back` };
    }
    const snack = SNACKS.find((n) => a.id === `buy-${n.id}`);
    if (!snack) return s;
    if (s.stock[snack.id] <= 0 && bug !== 3) return { ...s, screen: `${snack.name} is sold out`, tray: "Empty" };
    const enough = bug === 1 ? s.credit > snack.price : s.credit >= snack.price;
    if (!enough) return { ...s, screen: `${snack.name} costs ${money(snack.price)}`, tray: "Empty" };
    const due = s.credit - snack.price;
    const change = bug === 2 ? Math.min(due, 100) : due;
    return {
      credit: 0,
      coins: [],
      stock: { ...s.stock, [snack.id]: s.stock[snack.id] - 1 },
      screen: "Enjoy!",
      tray: change > 0 ? `${snack.name} and ${money(change)} change` : snack.name,
    };
  },
  view: (s) => ({
    credit: money(s.credit),
    screen: s.screen,
    tray: s.tray,
    coins: COINS.map(({ id, label }) => ({ id, label })),
    snacks: SNACKS.map((n) => ({
      id: n.id,
      name: n.name,
      price: money(n.price),
      left: s.stock[n.id] === 0 ? "Sold out" : `${String(s.stock[n.id]).replace("-", "−")} left`,
      soldOut: s.stock[n.id] === 0,
    })),
  }),
  moves: () => [
    ...COINS.map(({ id }) => ({ id })),
    ...SNACKS.map(({ id }) => ({ id: `buy-${id}` })),
    { id: "cancel" },
  ],
};
