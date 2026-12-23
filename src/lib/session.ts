import type { Action, AnyModel, Bug, BugNumber } from "./types.ts";

/**
 * A mini app being played. The same actions run through the buggy app and through a clean copy.
 * The bug has shown itself as soon as the two would look different on screen.
 */
export interface Session {
  model: AnyModel;
  bug: BugNumber;
  buggy: unknown;
  clean: unknown;
  shown: boolean;
}

export function startSession(model: AnyModel, bug: BugNumber): Session {
  return { model, bug, buggy: model.init(), clean: model.init(), shown: false };
}

export function buggyView(s: Session): unknown {
  return s.model.view(s.buggy, s.bug);
}

export function cleanView(s: Session): unknown {
  return s.model.view(s.clean, 0);
}

export function send(s: Session, action: Action): Session {
  const next = {
    ...s,
    buggy: s.model.step(s.buggy, action, s.bug),
    clean: s.model.step(s.clean, action, 0),
  };
  return { ...next, shown: s.shown || JSON.stringify(buggyView(next)) !== JSON.stringify(cleanView(next)) };
}

/** Starts the app again. A bug that already showed stays counted as seen. */
export function restart(s: Session): Session {
  return { ...startSession(s.model, s.bug), shown: s.shown };
}

/** Plays a bug's steps from a fresh start, for the "what happened" comparison. */
export function replay(model: AnyModel, bug: Bug): Session {
  return bug.steps.flatMap((step) => step.acts).reduce(send, startSession(model, bug.rule));
}
