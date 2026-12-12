import type { TaskStatus } from '../sync/types';

const vtodoStatuses = { TODO: 'NEEDS-ACTION', IN_PROGRESS: 'IN-PROCESS', DONE: 'COMPLETED', CANCELLED: 'CANCELLED' } as const;

export function statusFromVTODO(status: string, extended = false): TaskStatus {
  if (status === vtodoStatuses.DONE) return 'DONE';
  if (status === vtodoStatuses.CANCELLED) return 'CANCELLED';
  if (extended && status === vtodoStatuses.IN_PROGRESS) return 'IN_PROGRESS';
  return 'TODO';
}

/** The single wire transition planner. Ordinary Tasks preserves foreign open progress. */
export function planStatusWrite(current: string, desired: TaskStatus, isUpdate: boolean, extended = false): {
  status?: typeof vtodoStatuses[TaskStatus];
  resetProgress: boolean;
} {
  const prior = statusFromVTODO(current, extended);
  const reopen = isUpdate && (prior === 'DONE' || prior === 'CANCELLED') && (desired === 'TODO' || desired === 'IN_PROGRESS');
  if (isUpdate && desired === 'TODO' && !extended && !reopen) return { resetProgress: false };
  return { status: vtodoStatuses[desired], resetProgress: reopen || (isUpdate && extended && prior === 'IN_PROGRESS' && desired === 'TODO') };
}

/** A single authored checkbox character, never a line break or closing bracket. */
export function validAbyssSymbol(value: unknown): value is string {
  return typeof value === 'string' && value.length === 1 && value.charCodeAt(0) >= 32 && value.charCodeAt(0) !== 127 && (value.charCodeAt(0)<0xd800 || value.charCodeAt(0)>0xdfff) && value !== '[' && value !== ']' && value !== '\\';
}
export function encodeAbyssSymbol(value: string | null): string {
  return validAbyssSymbol(value) ? encodeURIComponent(value) : '';
}
export function decodeAbyssSymbol(value: string): string | null {
  try {
    const symbol = decodeURIComponent(value);
    return validAbyssSymbol(symbol) ? symbol : null;
  } catch { return null; }
}
