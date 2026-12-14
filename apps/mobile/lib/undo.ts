// One undo at a time, shown by <UndoBar /> for a few seconds after a quick answer or a delete.
type Undo = { id: number; message: string; run: () => Promise<void> | void };

let current: Undo | null = null;
let next = 1;
const listeners = new Set<(u: Undo | null) => void>();

export function offerUndo(message: string, run: Undo['run']) {
  current = { id: next++, message, run };
  listeners.forEach((l) => l(current));
}

export function clearUndo(id?: number) {
  if (id !== undefined && current?.id !== id) return;
  current = null;
  listeners.forEach((l) => l(null));
}

export function subscribeUndo(listener: (u: Undo | null) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export type { Undo };
