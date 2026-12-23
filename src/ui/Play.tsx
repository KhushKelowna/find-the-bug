import type { VNode } from "preact";
import { useState } from "preact/hooks";
import medians from "../data/monkey.json";
import { roundPoints, SECONDS, WRONG_COSTS, type Round, type RoundResult } from "../lib/hunt.ts";
import { specimenId } from "../lib/progress.ts";
import { buggyView, restart, send, startSession, type Session } from "../lib/session.ts";
import { RULE_NUMBERS, type RuleNumber } from "../lib/types.ts";
import { screenFor } from "../screens/index.ts";
import { Beetle } from "./Beetle.tsx";
import { Compare } from "./Compare.tsx";
import { Heading } from "./Heading.tsx";
import { useClock } from "./useClock.ts";

interface RoundProps {
  round: Round;
  timed: boolean;
  scored: boolean;
  /** For example "App 2 of 5". */
  place: string;
  nextLabel: string;
  onCatch: (id: string) => void;
  onNext: (result: RoundResult) => void;
}

/** One app from its introduction to the reveal. */
export function PlayRound(props: RoundProps): VNode {
  const [phase, setPhase] = useState<"intro" | "playing">("intro");
  const [result, setResult] = useState<RoundResult | null>(null);
  const { model, bug } = props.round;

  if (result) {
    return (
      <Reveal
        {...props}
        result={result}
        onNext={() => {
          props.onNext(result);
        }}
      />
    );
  }
  if (phase === "intro") {
    return (
      <main class={`intro mini-${model.id}`}>
        <p class="place">{props.place}</p>
        <Heading>{model.name}</Heading>
        <p class="lead">{model.tagline}</p>
        <p>
          It has five rules and breaks one of them. Use the app, find the broken rule and report it.
          {props.timed
            ? ` You have ${SECONDS} seconds, and a wrong report costs ${WRONG_COSTS}.`
            : " There’s no clock, so take your time."}
        </p>
        <button
          type="button"
          class="btn btn-main"
          data-testid="start-round"
          onClick={() => {
            setPhase("playing");
          }}
        >
          {props.timed ? "Start the clock" : "Start"}
        </button>
      </main>
    );
  }
  return (
    <Playing
      {...props}
      onDone={(r) => {
        if (r.outcome === "found") props.onCatch(specimenId(model, bug));
        setResult(r);
      }}
    />
  );
}

function Playing(props: RoundProps & { onDone: (result: RoundResult) => void }): VNode {
  const { model, bug } = props.round;
  const [session, setSession] = useState<Session>(() => startSession(model, bug.rule));
  const [deadline, setDeadline] = useState(() => (props.timed ? Date.now() + SECONDS * 1000 : null));
  const [picked, setPicked] = useState<RuleNumber | null>(null);
  const [cleared, setCleared] = useState<RuleNumber[]>([]);
  const [message, setMessage] = useState("");
  const missed = () => {
    props.onDone({ outcome: "missed", points: 0 });
  };
  const left = useClock(deadline, missed);
  const Screen = screenFor(model.id);

  const report = (rule: RuleNumber) => {
    if (rule === bug.rule) {
      const secondsLeft = deadline === null ? null : (deadline - Date.now()) / 1000;
      props.onDone({
        outcome: session.shown ? "found" : "lucky",
        points: roundPoints({ secondsLeft, wrong: cleared.length, shown: session.shown }),
      });
      return;
    }
    setCleared([...cleared, rule]);
    setPicked(null);
    setDeadline((d) => (d === null ? null : d - WRONG_COSTS * 1000));
    setMessage(`Rule ${rule} works.${props.timed ? ` ${WRONG_COSTS} seconds gone.` : ""}`);
    document.getElementById("rules-title")?.focus();
  };

  return (
    <>
      <Clock left={left} place={props.place} />
      <main class="play">
        <section class={`mini-window mini-${model.id}`} aria-labelledby="app-title">
          <header>
            <Heading>
              <span id="app-title">{model.name}</span>
            </Heading>
            <a
              class="skip"
              href="#rules-title"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("rules-title")?.focus();
              }}
            >
              Go to the rules
            </a>
            <button
              type="button"
              class="restart"
              data-testid="restart-app"
              onClick={() => {
                setSession(restart(session));
              }}
            >
              Restart app
            </button>
          </header>
          <div class="mini" data-testid="mini-app">
            <Screen
              v={buggyView(session)}
              send={(id, value) => {
                setSession((s) => send(s, value === undefined ? { id } : { id, value }));
              }}
            />
          </div>
        </section>
        <section class="rules" aria-labelledby="rules-title">
          <h2 id="rules-title" tabIndex={-1}>
            Which rule is broken?
          </h2>
          <p class="rules-message" role="status">
            {message}
          </p>
          <div role="radiogroup" aria-labelledby="rules-title">
            {RULE_NUMBERS.map((n) => {
              const works = cleared.includes(n);
              return (
                <div key={n} class={`rule ${picked === n ? "rule-on" : ""} ${works ? "rule-works" : ""}`}>
                  <label>
                    <input
                      type="radio"
                      name="rule"
                      data-testid={`rule-${n}`}
                      checked={picked === n}
                      disabled={works}
                      onChange={() => {
                        setPicked(n);
                      }}
                    />
                    <span class="rule-number" aria-hidden="true">
                      {works ? "✓" : n}
                    </span>
                    <span>
                      {model.rules[n - 1]}
                      {works && <b> This one works.</b>}
                    </span>
                  </label>
                  {picked === n && (
                    <button
                      type="button"
                      class="btn btn-report"
                      data-testid="report"
                      onClick={() => {
                        report(n);
                      }}
                    >
                      Report rule {n} as broken
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          <button type="button" class="link" data-testid="give-up" onClick={missed}>
            Give up and show me
          </button>
        </section>
      </main>
    </>
  );
}

function Clock({ left, place }: { left: number | null; place: string }): VNode {
  if (left === null) {
    return (
      <section class="clock" aria-label="Round">
        <span>{place}</span>
        <span>No clock</span>
      </section>
    );
  }
  const seconds = Math.ceil(left);
  // REQ-A11Y-006: say the time only at these moments.
  const spoken = seconds <= 10 ? "10 seconds left" : seconds <= 30 ? "30 seconds left" : seconds <= 60 ? "60 seconds left" : "";
  return (
    <section class={`clock ${seconds <= 10 ? "clock-late" : ""}`} aria-label="Round">
      <span>{place}</span>
      <span class="clock-bar" aria-hidden="true">
        <span style={{ transform: `scaleX(${left / SECONDS})` }} />
      </span>
      <span role="timer" aria-live="off" data-testid="seconds">
        {seconds}
        <span class="sr"> seconds left</span>
      </span>
      <span class="sr" role="status">
        {spoken}
      </span>
    </section>
  );
}

const TITLES = { found: "Caught it!", lucky: "Lucky guess", missed: "It got away" };

function Reveal(props: RoundProps & { result: RoundResult; onNext: () => void }): VNode {
  const { model, bug } = props.round;
  const { outcome, points } = props.result;
  const id = specimenId(model, bug);
  const median = (medians as Record<string, number | null>)[id] ?? null;
  return (
    <main class={`reveal reveal-${outcome}`}>
      <div class="reveal-top">
        <div class="specimen">
          <Beetle id={id} caught={outcome === "found"} />
          <p>
            <i lang="la">{bug.latin}</i>
            <span>{outcome === "found" ? "Added to your collection" : "Not in your collection yet"}</span>
          </p>
        </div>
        <div>
          <p class="place">{model.name}</p>
          <Heading>{TITLES[outcome]}</Heading>
          <p class="lead">{bug.tell}</p>
          {outcome === "lucky" && (
            <p>
              You named the right rule before the bug had shown itself.{" "}
              {props.scored && "A guess is worth very little. "}Next time, make it happen first.
            </p>
          )}
          <p>
            Broken rule {bug.rule}: {model.rules[bug.rule - 1]}
          </p>
          <div class="reveal-actions">
            {props.scored && (
              <p class="points" data-testid="round-points">
                {points.toLocaleString("en-US")} <span>points</span>
              </p>
            )}
            <button type="button" class="btn btn-main" data-testid="next" onClick={props.onNext}>
              {props.nextLabel}
            </button>
          </div>
        </div>
      </div>
      <section class="how">
        <h2>How to make it happen</h2>
        <ol>
          {bug.steps.map((s) => (
            <li key={s.say}>{s.say}</li>
          ))}
        </ol>
        <p class="technique">
          <b>Tester’s habit:</b> {bug.technique}
        </p>
        <p class="monkey">
          {median === null
            ? "Pressing things at random rarely finds this one: most tries gave up after 1,000 presses."
            : `Pressing things at random sets this one off after about ${median} presses. Noticing it is the hard part.`}
        </p>
      </section>
      <Compare model={model} bug={bug} />
    </main>
  );
}
