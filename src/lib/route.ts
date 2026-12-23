import { appById } from "./apps/index.ts";
import { MAX_ROUND_POINTS, parseCode, ROUNDS } from "./hunt.ts";

export type Route =
  | { page: "home" }
  | { page: "collection" }
  | { page: "daily" }
  | { page: "hunt"; code: string; beat: number | null }
  | { page: "practice"; app: string };

/** Reads the part of the address after #. Anything unknown goes home. */
export function parseRoute(hash: string): Route {
  const [path = "", query = ""] = hash.replace(/^#?\/?/, "").split("?");
  const [page, value = ""] = path.split("/");
  if (page === "collection") return { page };
  if (page === "daily") return { page };
  if (page === "practice" && appById(value)) return { page, app: value };
  if (page === "hunt") {
    const code = parseCode(value);
    if (code) {
      const raw = new URLSearchParams(query).get("beat") ?? "";
      const beat = /^\d{1,4}$/.test(raw) ? Number(raw) : null;
      return { page, code, beat: beat !== null && beat <= MAX_ROUND_POINTS * ROUNDS ? beat : null };
    }
  }
  return { page: "home" };
}
