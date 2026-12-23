import type { VNode } from "preact";
import type { ScoresView } from "../lib/apps/scores.ts";
import { Btn, type ScreenProps } from "./parts.tsx";

export function ScoresScreen({ v, send }: ScreenProps<ScoresView>): VNode {
  const arrow = v.flipped ? "↑" : "↓";
  const sorted = (column: "name" | "score") => (v.sort === column ? "other" : "none");
  return (
    <>
      <label class="m-field">
        <span class="m-dim">Search players</span>
        <input
          class="m-input"
          data-testid="search"
          type="text"
          autocomplete="off"
          autocapitalize="off"
          spellcheck={false}
          value={v.search}
          onInput={(e) => {
            send("search", e.currentTarget.value);
          }}
        />
      </label>
      <table class="m-table">
        <thead>
          <tr>
            <th scope="col">Rank</th>
            <th scope="col" aria-sort={sorted("name")}>
              <Btn id="sort-name" send={send}>
                Name {v.sort === "name" ? arrow : ""}
              </Btn>
            </th>
            <th scope="col" aria-sort={sorted("score")}>
              <Btn id="sort-score" send={send}>
                Score {v.sort === "score" ? arrow : ""}
              </Btn>
            </th>
          </tr>
        </thead>
        <tbody>
          {v.rows.map((r) => (
            <tr key={r.name}>
              <td>{r.rank}</td>
              <td>{r.name}</td>
              <td>{r.score}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p class="m-note" role="status">
        {v.rows.length === 0 ? "No players found." : ""}
      </p>
    </>
  );
}
