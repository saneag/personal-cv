import { describe, expect, it } from 'vitest';
import { canMerge, record, redo, undo, type History } from '../src/lib/history';

const empty: History<string> = { past: [], future: [] };

describe('edit history', () => {
  it('undoes and redoes edits in order', () => {
    let history = record(empty, 'a', false);
    history = record(history, 'b', false);
    const first = undo(history, 'c');
    expect(first?.value).toBe('b');
    const second = undo(first!.history, 'b');
    expect(second?.value).toBe('a');
    expect(undo(second!.history, 'a')).toBeNull();
    const again = redo(second!.history, 'a');
    expect(again?.value).toBe('b');
    expect(redo(again!.history, 'b')?.value).toBe('c');
  });
  it('drops redo states when a new edit is made after undoing', () => {
    const undone = undo(record(empty, 'a', false), 'b')!;
    expect(redo(record(undone.history, 'a', false), 'x')).toBeNull();
  });
  it('merges quick edits to the same field into one undo step', () => {
    let history = record(empty, 'a', false);
    history = record(history, 'ab', true);
    history = record(history, 'abc', true);
    expect(history.past).toEqual(['a']);
  });
  it('keeps only the most recent steps', () => {
    let history = empty;
    for (let i = 0; i < 5; i++) history = record(history, String(i), false, 3);
    expect(history.past).toEqual(['2', '3', '4']);
  });
  it('merges only the same field within the time window', () => {
    const last = { key: 'profile.name', time: 1000 };
    expect(canMerge(last, 'profile.name', 1500)).toBe(true);
    expect(canMerge(last, 'profile.name', 2500)).toBe(false);
    expect(canMerge(last, 'profile.role', 1500)).toBe(false);
    expect(canMerge(last, undefined, 1500)).toBe(false);
  });
});
