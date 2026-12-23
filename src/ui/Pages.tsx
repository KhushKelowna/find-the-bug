import type { VNode } from "preact";
import { useState } from "preact/hooks";
import { APPS } from "../lib/apps/index.ts";
import {
  dayKey,
  makeHunt,
  MAX_ROUND_POINTS,
  newCode,
  ROUNDS,
  shareText,
  totalPoints,
  type Round,
  type RoundResult,
} from "../lib/hunt.ts";
import { addCatch, finishHunt, SPECIMENS, specimenId, type Progress } from "../lib/progress.ts";
import { pick } from "../lib/random.ts";
import type { AnyModel } from "../lib/types.ts";
import { Beetle } from "./Beetle.tsx";
import { Heading } from "./Heading.tsx";
import { PlayRound } from "./Play.tsx";

export interface PageProps {
  progress: Progress;
  update: (change: (p: Progress) => Progress) => void;
}

const niceDay = (date: Date) => date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
const huntLink = () => `#/hunt/${newCode(Math.random)}`;

export function Home({ progress, update }: PageProps): VNode {
  const today = dayKey(new Date());
  const done = progress.daily?.day === today ? progress.daily : null;
  const [random] = useState(huntLink);
  return (
    <main class="home">
      <section class="hero">
        <div>
          <Heading>Find the Bug</Heading>
          <p class="lead">Eight tiny apps. Each one breaks one of its own rules. Can you catch it in 90 seconds?</p>
          <div class="hero-actions">
            <a class="btn btn-main" href="#/daily" data-testid="play-daily">
              {done ? "Replay today’s hunt" : "Play today’s hunt"}
            </a>
            <a class="btn" href={random} data-testid="play-random">
              Random hunt
            </a>
          </div>
          <p class="hero-note">
            {done
              ? `You scored ${done.score.toLocaleString("en-US")} today. A new hunt starts at midnight.`
              : `${niceDay(new Date())}. Five apps, the same ones for everyone.`}
          </p>
          <label class="switch">
            <input
              type="checkbox"
              role="switch"
              data-testid="clock-switch"
              checked={progress.clock}
              onChange={(e) => {
                const clock = e.currentTarget.checked;
                update((p) => ({ ...p, clock }));
              }}
            />
            <span>Play against the clock</span>
          </label>
        </div>
        <Beetle id="hero-9" class="hero-beetle" />
      </section>

      <section class="drawer-section">
        <div class="section-head">
          <h2>Your collection</h2>
          <p>
            {progress.caught.length} of {SPECIMENS.length} caught. <a href="#/collection">Open the drawer</a>
          </p>
        </div>
        <Drawer caught={progress.caught} />
      </section>

      <section>
        <div class="section-head">
          <h2>Practice one app</h2>
          <p>No clock, no score, a random bug each time.</p>
        </div>
        <ul class="apps">
          {APPS.map((app) => (
            <li key={app.id}>
              <a class={`app-card mini-${app.id}`} href={`#/practice/${app.id}`} data-testid={`practice-${app.id}`}>
                <b>{app.name}</b>
                <span>{app.tagline}</span>
                <span class="app-count">{progress.caught.filter((id) => id.startsWith(`${app.id}-`)).length} of 5 caught</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

function Drawer({ caught }: { caught: string[] }): VNode {
  return (
    <div class="drawer" aria-hidden="true">
      {SPECIMENS.map((s) => (
        <span key={s.id}>
          <Beetle id={s.id} caught={caught.includes(s.id)} />
        </span>
      ))}
    </div>
  );
}

export function Collection({ progress }: PageProps): VNode {
  return (
    <main class="collection">
      <Heading>Your collection</Heading>
      <p class="lead">
        {progress.caught.length === SPECIMENS.length
          ? "All 40 caught. There’s nothing left to teach you here."
          : `${progress.caught.length} of ${SPECIMENS.length} caught. A bug is pinned here once you’ve made it show itself and reported it.`}
      </p>
      {APPS.map((app) => (
        <section key={app.id}>
          <div class="section-head">
            <h2>{app.name}</h2>
            <p>
              <a href={`#/practice/${app.id}`}>Practice</a>
            </p>
          </div>
          <ul class="tray">
            {app.bugs.map((bug) => {
              const id = specimenId(app, bug);
              const caught = progress.caught.includes(id);
              return (
                <li key={id} class={caught ? "" : "tray-missing"}>
                  <Beetle id={id} caught={caught} />
                  {caught ? <i lang="la">{bug.latin}</i> : <span>Not caught</span>}
                  {caught && <span>{bug.tell}</span>}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </main>
  );
}

export function Hunt(props: PageProps & { seed: string; title: string; day: string | null; beat: number | null }): VNode {
  const [rounds] = useState(() => makeHunt(props.seed));
  // Keep the setting the hunt began with.
  const [timed] = useState(props.progress.clock);
  const [results, setResults] = useState<RoundResult[]>([]);
  const round = rounds[results.length];
  if (!round) return <Results {...props} rounds={rounds} results={results} timed={timed} />;
  return (
    <PlayRound
      key={results.length}
      round={round}
      timed={timed}
      scored
      place={`App ${results.length + 1} of ${ROUNDS}`}
      nextLabel={results.length + 1 === ROUNDS ? "See your score" : "Next app"}
      onCatch={(id) => {
        props.update((p) => addCatch(p, id));
      }}
      onNext={(result) => {
        const all = [...results, result];
        setResults(all);
        if (all.length === ROUNDS) props.update((p) => finishHunt(p, all, props.day));
      }}
    />
  );
}

const verdict = (score: number, timed: boolean, found: number) => {
  if (found === 0) return "They all got away this time.";
  if (!timed) return found === ROUNDS ? "A clean sweep." : "Good hunting.";
  if (score >= 4000) return "Nothing ships past you.";
  if (score >= 2500) return "Sharp eyes.";
  return "Good hunting.";
};

function Results(props: {
  rounds: Round[];
  results: RoundResult[];
  timed: boolean;
  title: string;
  seed: string;
  day: string | null;
  beat: number | null;
}): VNode {
  const { rounds, results, timed, beat } = props;
  const [copied, setCopied] = useState("");
  const [again] = useState(huntLink);
  const score = totalPoints(results);
  const found = results.filter((r) => r.outcome !== "missed").length;
  const base = `${location.origin}${location.pathname}`;
  const url = props.day ? `${base}#/daily` : `${base}#/hunt/${props.seed}?beat=${score}`;
  const text = shareText({ title: props.title, results, timed, url });
  return (
    <main class="results">
      <p class="place">{props.title}</p>
      <Heading>
        <span class="total" data-testid="total">
          {score.toLocaleString("en-US")}
        </span>{" "}
        <span class="total-of">of {(MAX_ROUND_POINTS * ROUNDS).toLocaleString("en-US")} points</span>
      </Heading>
      <p class="lead">
        {beat === null
          ? verdict(score, timed, found)
          : score > beat
            ? `You beat ${beat.toLocaleString("en-US")}.`
            : score === beat
              ? `A tie at ${beat.toLocaleString("en-US")}.`
              : `${beat.toLocaleString("en-US")} still stands.`}
      </p>
      <ul class="result-list">
        {rounds.map(({ model, bug }, i) => {
          const r = results[i];
          if (!r) return null;
          const id = specimenId(model, bug);
          return (
            <li key={id}>
              <Beetle id={id} caught={r.outcome === "found"} />
              <span>
                <b>{model.name}</b> <i lang="la">{bug.latin}</i>
              </span>
              <span>{{ found: "Caught", lucky: "Lucky guess", missed: "Got away" }[r.outcome]}</span>
              <b>{r.points.toLocaleString("en-US")}</b>
            </li>
          );
        })}
      </ul>
      <div class="hero-actions">
        <button
          type="button"
          class="btn btn-main"
          data-testid="share"
          onClick={() => {
            navigator.clipboard.writeText(text).then(
              () => {
                setCopied("Copied. Paste it anywhere.");
              },
              () => {
                setCopied("Your browser blocked copying. Select the text below instead.");
              },
            );
          }}
        >
          Copy result and link
        </button>
        <a class="btn" href={again}>
          Random hunt
        </a>
        <a class="btn" href="#/">
          Home
        </a>
      </div>
      <p role="status" class="copied">
        {copied}
      </p>
      <pre class="share" data-testid="share-text">
        {text}
      </pre>
    </main>
  );
}

export function Practice({ app, progress, update }: PageProps & { app: AnyModel }): VNode {
  const choose = (caught: string[], last?: number) => {
    const others = app.bugs.filter((b) => b.rule !== last);
    const fresh = others.filter((b) => !caught.includes(specimenId(app, b)));
    return pick(fresh.length > 0 ? fresh : others, Math.random);
  };
  const [{ bug, n }, setTurn] = useState(() => ({ bug: choose(progress.caught), n: 0 }));
  return (
    <PlayRound
      key={n}
      round={{ model: app, bug }}
      timed={false}
      scored={false}
      place="Practice"
      nextLabel="Another bug"
      onCatch={(id) => {
        update((p) => addCatch(p, id));
      }}
      onNext={() => {
        setTurn({ bug: choose(progress.caught, bug.rule), n: n + 1 });
      }}
    />
  );
}

/** The introduction to a hunt someone shared, before the first app. */
export function Challenge({ code, beat, onStart }: { code: string; beat: number; onStart: () => void }): VNode {
  return (
    <main class="intro">
      <p class="place">Hunt {code}</p>
      <Heading>Beat {beat.toLocaleString("en-US")}</Heading>
      <p class="lead">Someone sent you their hunt. You get the same five apps with the same five bugs.</p>
      <button type="button" class="btn btn-main" data-testid="accept" onClick={onStart}>
        Take the challenge
      </button>
    </main>
  );
}
