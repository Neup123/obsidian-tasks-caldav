import type { TaskStatus } from '../sync/types';

const vtodoStatuses = { TODO: 'NEEDS-ACTION', DONE: 'COMPLETED', CANCELLED: 'CANCELLED' } as const;

export function statusFromVTODO(status: string): TaskStatus {
  if (status === vtodoStatuses.DONE) return 'DONE';
  if (status === vtodoStatuses.CANCELLED) return 'CANCELLED';
  return 'TODO';
}

/** Preserve foreign open status on metadata edits; explicitly reopen terminal tasks. */
export function planStatusWrite(current: string, desired: TaskStatus, isUpdate: boolean): {
  status?: typeof vtodoStatuses[TaskStatus];
  resetProgress: boolean;
} {
  const reopen = isUpdate && desired === 'TODO' && statusFromVTODO(current) !== 'TODO';
  if (isUpdate && desired === 'TODO' && !reopen) return { resetProgress: false };
  return { status: vtodoStatuses[desired], resetProgress: reopen };
}
