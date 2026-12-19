/**
 * Keyboard shortcuts for the web app. Kept free of DOM types so it runs in tests; the browser bundle
 * wires `handleKey` to `keydown`.
 */

export type ShortcutAction = "new-task" | "new-project" | "go-home" | "focus-search";

export interface KeyPress {
  readonly key: string;
  readonly shiftKey: boolean;
  readonly metaKey: boolean;
  readonly ctrlKey: boolean;
  /** True while the user is typing in an input, where shortcuts must not fire. */
  readonly inTextField: boolean;
}

/** Bindings are matched on `event.key` plus the Shift state (Shift+N was added in 0.9.2). */
const BINDINGS: { key: string; shift: boolean; action: ShortcutAction }[] = [
  { key: "N", shift: false, action: "new-task" },
  { key: "N", shift: true, action: "new-project" },
  { key: "/", shift: false, action: "focus-search" },
];

/** `G` then `H` goes home; `pending` carries the first key of a two-key sequence. */
export function handleKey(press: KeyPress, pending: string | null): { action: ShortcutAction | null; pending: string | null } {
  if (press.inTextField || press.metaKey || press.ctrlKey) {
    return { action: null, pending: null };
  }
  if (pending === "g" && press.key.toLowerCase() === "h") {
    return { action: "go-home", pending: null };
  }
  if (press.key.toLowerCase() === "g") {
    return { action: null, pending: "g" };
  }
  const binding = BINDINGS.find((b) => b.key === press.key && b.shift === press.shiftKey);
  return { action: binding?.action ?? null, pending: null };
}
