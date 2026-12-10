import type { TaskPriority } from '../sync/types';

// Both task providers use the same six ordered priorities. Keep their codes
// and the Tasks-compatible emoji in one table.
const levels = [
  { value: 'highest', tasks: '0', abyss: 'A', emoji: '🔺' },
  { value: 'high', tasks: '1', abyss: 'B', emoji: '⏫' },
  { value: 'medium', tasks: '2', abyss: 'C', emoji: '🔼' },
  { value: 'none', tasks: '3', abyss: 'D', emoji: '' },
  { value: 'low', tasks: '4', abyss: 'E', emoji: '🔽' },
  { value: 'lowest', tasks: '5', abyss: 'F', emoji: '⏬' },
] as const;

export type AbyssPriority = typeof levels[number]['abyss'];

export function taskPriorityFromCode(code: string): TaskPriority {
  return levels.find(level => level.tasks === code)?.value ?? 'none';
}

export function taskCodeFromAbyss(code: AbyssPriority): string {
  return levels.find(level => level.abyss === code)?.tasks ?? '3';
}

export function priorityMarkdown(priority: TaskPriority, format: 'emoji' | 'dataview'): string {
  const level = levels.find(item => item.value === priority);
  if (!level || !level.emoji) return '';
  return format === 'dataview' ? ` [priority:: ${level.value}]` : ' ' + level.emoji;
}
