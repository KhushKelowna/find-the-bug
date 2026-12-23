import { money } from "../format.ts";
import { press, type AppModel } from "../types.ts";

const MENU = [
  { id: "espresso", name: "Espresso", price: 300 },
  { id: "latte", name: "Latte", price: 500 },
  { id: "cookie", name: "Cookie", price: 200 },
] as const;
type ItemId = (typeof MENU)[number]["id"];
const MAX = 6;

export interface CoffeeState {
  qty: Record<ItemId, number>;
  codeUses: number;
  note: string;
}

export interface CoffeeView {
  items: { id: ItemId; name: string; price: string; qty: number; canAdd: boolean; canRemove: boolean }[];
  subtotal: string;
  bigOrder: string;
  code: string;
  total: string;
  note: string;
}

const empty = (): CoffeeState => ({ qty: { espresso: 0, latte: 0, cookie: 0 }, codeUses: 0, note: "" });

export const coffee: AppModel<CoffeeState, CoffeeView> = {
  id: "coffee",
  name: "Bean There",
  tagline: "A coffee cart that adds up your order.",
  rules: [
    "You can order 0 to 6 of each item.",
    "The subtotal is price times quantity for everything in the cart.",
    "Orders of $20 or more get 10% off the subtotal.",
    "Code BEANS takes $3 off, once per order.",
    "Empty cart clears everything, the code too.",
  ],
  bugs: [
    {
      rule: 1,
      latin: "Unomoria excessa",
      level: 1,
      tell: "The cart let you order a seventh.",
      technique: "Test the limit, then one past it.",
      steps: [{ say: "Add 7 espressos.", acts: press("espresso-add", 7) }],
    },
    {
      rule: 2,
      latin: "Crustula neglecta",
      level: 3,
      tell: "With all three items in the cart, the cookies were free.",
      technique: "Try things together, not only one at a time.",
      steps: [
        { say: "Add an espresso.", acts: press("espresso-add") },
        { say: "Add a latte.", acts: press("latte-add") },
        { say: "Add a cookie.", acts: press("cookie-add") },
      ],
    },
    {
      rule: 3,
      latin: "Limitus exactus",
      level: 2,
      tell: "An order of exactly $20 got no discount.",
      technique: "Hit the boundary exactly. “Or more” includes the number itself.",
      steps: [{ say: "Add 4 lattes, exactly $20.", acts: press("latte-add", 4) }],
    },
    {
      rule: 4,
      latin: "Bisbeania gemina",
      level: 1,
      tell: "The same code worked twice.",
      technique: "Do it again. Anything meant to happen once deserves a second press.",
      steps: [
        { say: "Add 2 lattes.", acts: press("latte-add", 2) },
        { say: "Use code BEANS twice.", acts: press("use-code", 2) },
      ],
    },
    {
      rule: 5,
      latin: "Residua pertinax",
      level: 2,
      tell: "The code survived an emptied cart.",
      technique: "After a reset, look for anything left behind.",
      steps: [
        { say: "Use code BEANS.", acts: press("use-code") },
        { say: "Empty the cart.", acts: press("empty-cart") },
      ],
    },
  ],
  init: empty,
  step(s, a, bug) {
    if (a.id === "use-code") {
      if (s.codeUses > 0 && bug !== 4) return { ...s, note: "BEANS is already used." };
      return { ...s, codeUses: s.codeUses + 1, note: "Code applied." };
    }
    if (a.id === "empty-cart") {
      return { ...empty(), codeUses: bug === 5 ? s.codeUses : 0, note: "Cart emptied." };
    }
    for (const { id } of MENU) {
      const max = bug === 1 ? MAX + 1 : MAX;
      if (a.id === `${id}-add` && s.qty[id] < max) {
        return { ...s, qty: { ...s.qty, [id]: s.qty[id] + 1 }, note: "" };
      }
      if (a.id === `${id}-remove` && s.qty[id] > 0) {
        return { ...s, qty: { ...s.qty, [id]: s.qty[id] - 1 }, note: "" };
      }
    }
    return s;
  },
  view(s, bug) {
    const allThree = MENU.every((item) => s.qty[item.id] > 0);
    const subtotal = MENU.reduce(
      (sum, item) => (bug === 2 && allThree && item.id === "cookie" ? sum : sum + item.price * s.qty[item.id]),
      0,
    );
    const big = bug === 3 ? subtotal > 2000 : subtotal >= 2000;
    const bigOrder = big ? subtotal / 10 : 0;
    const code = 300 * s.codeUses;
    return {
      items: MENU.map((item) => ({
        id: item.id,
        name: item.name,
        price: money(item.price),
        qty: s.qty[item.id],
        // Looks the same with bug 1 planted: the extra item has to be found by pressing.
        canAdd: s.qty[item.id] < MAX,
        canRemove: s.qty[item.id] > 0,
      })),
      subtotal: money(subtotal),
      bigOrder: money(-bigOrder),
      code: money(-code),
      total: money(Math.max(0, subtotal - bigOrder - code)),
      note: s.note,
    };
  },
  moves: () => [
    ...MENU.flatMap(({ id }) => [{ id: `${id}-add` }, { id: `${id}-remove` }]),
    { id: "use-code" },
    { id: "empty-cart" },
  ],
};
