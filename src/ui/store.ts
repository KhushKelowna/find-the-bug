import { useState } from "preact/hooks";
import { parseProgress, type Progress } from "../lib/progress.ts";

const KEY = "find-the-bug";

function load(): Progress {
  try {
    return parseProgress(localStorage.getItem(KEY));
  } catch {
    return parseProgress(null);
  }
}

/** Progress in local storage. The game still works when the browser refuses to store anything. */
export function useProgress(): [Progress, (change: (p: Progress) => Progress) => void] {
  const [progress, setProgress] = useState(load);
  const update = (change: (p: Progress) => Progress) => {
    setProgress((old) => {
      const next = change(old);
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // Storage is off or full: keep playing with this page's copy.
      }
      return next;
    });
  };
  return [progress, update];
}
