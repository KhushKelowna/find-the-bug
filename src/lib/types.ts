/** One thing a player can do: press the control with this id, or type a value into it. */
export interface Action {
  id: string;
  value?: string;
}

/** 0 means "no bug". 1 to 5 is the number of the rule the app breaks. */
export type BugNumber = 0 | 1 | 2 | 3 | 4 | 5;
export type RuleNumber = Exclude<BugNumber, 0>;
export const RULE_NUMBERS: readonly RuleNumber[] = [1, 2, 3, 4, 5];

export interface Step {
  say: string;
  acts: Action[];
}

export interface Bug {
  rule: RuleNumber;
  /** The specimen's made-up Latin name. */
  latin: string;
  level: 1 | 2 | 3;
  /** What went wrong, in one sentence. */
  tell: string;
  /** The testing technique that finds it. */
  technique: string;
  /** Shortest useful way to make the bug show. The last action is the one that shows it. */
  steps: Step[];
}

/**
 * A mini app. Everything the player can see is in the view, so two sessions with equal views look
 * the same. Methods use method syntax so that a specific model fits AppModel<unknown, unknown>.
 */
export interface AppModel<S, V> {
  id: string;
  name: string;
  tagline: string;
  rules: readonly [string, string, string, string, string];
  bugs: readonly [Bug, Bug, Bug, Bug, Bug];
  init(): S;
  step(state: S, action: Action, bug: BugNumber): S;
  view(state: S, bug: BugNumber): V;
  /** Every control on screen, for the random clicker and the tests. */
  moves(): Action[];
}

export type AnyModel = AppModel<unknown, unknown>;

/** Shorthand for pressing the same control n times. */
export function press(id: string, times = 1): Action[] {
  return Array.from({ length: times }, () => ({ id }));
}
