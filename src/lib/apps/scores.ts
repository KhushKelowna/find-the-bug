import { press, type AppModel } from "../types.ts";

const PLAYERS = [
  { name: "Mara", score: 950 },
  { name: "bo", score: 1200 },
  { name: "Theo", score: 87 },
  { name: "Ana", score: 950 },
  { name: "eve", score: 410 },
  { name: "Rosa", score: 1005 },
] as const;
type Column = "name" | "score";

export interface ScoresState {
  sort: Column | null;
  flipped: boolean;
  search: string;
}

export interface ScoresView {
  sort: Column | null;
  flipped: boolean;
  search: string;
  rows: { rank: string; name: string; score: string }[];
}

const byText = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
const byName = (a: string, b: string) => byText(a.toLowerCase(), b.toLowerCase());

export const scores: AppModel<ScoresState, ScoresView> = {
  id: "scores",
  name: "High Scores",
  tagline: "The arcade’s leaderboard. Press a heading to sort.",
  rules: [
    "Sorting by score puts the highest first.",
    "Sorting by name goes A to Z and ignores capitals.",
    "Tied players share a rank, and the next rank is skipped: 1, 2, 2, 4. Ranks show when sorted by score.",
    "Search finds letters anywhere in a name and ignores capitals.",
    "Pressing the same heading again flips the order.",
  ],
  bugs: [
    {
      rule: 1,
      latin: "Alphabetus numeralis",
      level: 1,
      tell: "Scores were sorted as text, so 87 beat 1200.",
      technique: "Use numbers of different lengths.",
      steps: [{ say: "Sort by score.", acts: press("sort-score") }],
    },
    {
      rule: 2,
      latin: "Minuscula postrema",
      level: 2,
      tell: "Names without a capital went to the bottom.",
      technique: "Look for the odd data: lowercase, accents, spaces.",
      steps: [{ say: "Sort by name. bo and eve are last.", acts: press("sort-name") }],
    },
    {
      rule: 3,
      latin: "Aemula tertia",
      level: 2,
      tell: "After the tie, the next rank was 4 instead of 5.",
      technique: "Find the duplicates, then read the row after them.",
      steps: [{ say: "Sort by score and read the ranks.", acts: press("sort-score") }],
    },
    {
      rule: 4,
      latin: "Initium solum",
      level: 2,
      tell: "Search only looked at the start of each name.",
      technique: "Search for the middle and the end, not just the start.",
      steps: [{ say: "Search for “os”. Rosa should show.", acts: [{ id: "search", value: "os" }] }],
    },
    {
      rule: 5,
      latin: "Inversa immobilis",
      level: 1,
      tell: "The Score heading wouldn’t flip.",
      technique: "Test every control that shares a rule. Name flipped fine.",
      steps: [{ say: "Press the Score heading twice.", acts: press("sort-score", 2) }],
    },
  ],
  init: () => ({ sort: null, flipped: false, search: "" }),
  step(s, a, bug) {
    if (a.id === "search") return { ...s, search: (a.value ?? "").slice(0, 12) };
    const column = a.id === "sort-name" ? "name" : a.id === "sort-score" ? "score" : null;
    if (!column) return s;
    if (s.sort !== column) return { ...s, sort: column, flipped: false };
    return bug === 5 && column === "score" ? s : { ...s, flipped: !s.flipped };
  },
  view(s, bug) {
    const players = [...PLAYERS];
    if (s.sort === "name") players.sort((a, b) => (bug === 2 ? byText(a.name, b.name) : byName(a.name, b.name)));
    if (s.sort === "score") {
      players.sort(
        (a, b) =>
          (bug === 1 ? byText(String(b.score), String(a.score)) : b.score - a.score) || byName(a.name, b.name),
      );
    }
    if (s.flipped) players.reverse();
    const query = s.search.trim().toLowerCase();
    const rank = (score: number) => {
      const higher = PLAYERS.filter((p) => p.score > score).map((p) => p.score);
      return 1 + (bug === 3 ? new Set(higher).size : higher.length);
    };
    return {
      sort: s.sort,
      flipped: s.flipped,
      search: s.search,
      rows: players
        .filter((p) => (bug === 4 ? p.name.toLowerCase().startsWith(query) : p.name.toLowerCase().includes(query)))
        .map((p) => ({ rank: s.sort === "score" ? String(rank(p.score)) : "–", name: p.name, score: String(p.score) })),
    };
  },
  moves: () => [
    { id: "sort-name" },
    { id: "sort-score" },
    ...["", "a", "e", "o", "BO", "z"].map((value) => ({ id: "search", value })),
  ],
};
