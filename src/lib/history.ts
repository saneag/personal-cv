export interface History<T> {
  past: T[];
  future: T[];
}
export interface LastEdit {
  key: string;
  time: number;
}
const MAX_STEPS = 100;
const MERGE_WINDOW_MS = 1000;
export const emptyHistory = <T>(): History<T> => ({ past: [], future: [] });
export function canMerge(last: LastEdit, key: string | undefined, now: number) {
  return key !== undefined && last.key === key && now - last.time < MERGE_WINDOW_MS;
}
export function record<T>(history: History<T>, current: T, merge: boolean, limit = MAX_STEPS) {
  return {
    past: merge ? history.past : [...history.past, current].slice(-limit),
    future: [],
  };
}
export function undo<T>(history: History<T>, current: T) {
  const value = history.past.at(-1);
  if (value === undefined) return null;
  return {
    value,
    history: { past: history.past.slice(0, -1), future: [current, ...history.future] },
  };
}
export function redo<T>(history: History<T>, current: T) {
  const value = history.future[0];
  if (value === undefined) return null;
  return {
    value,
    history: { past: [...history.past, current], future: history.future.slice(1) },
  };
}
