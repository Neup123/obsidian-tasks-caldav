import { priorityMarkdown, taskCodeFromAbyss, taskPriorityFromCode } from './priorityFields';

describe('shared priority contract', () => {
  it.each([
    ['A', '0', 'highest', '🔺'],
    ['B', '1', 'high', '⏫'],
    ['C', '2', 'medium', '🔼'],
    ['D', '3', 'none', ''],
    ['E', '4', 'low', '🔽'],
    ['F', '5', 'lowest', '⏬'],
  ] as const)('maps provider priority %s in both formats', (abyss, tasks, priority, emoji) => {
    expect(taskCodeFromAbyss(abyss)).toBe(tasks);
    expect(taskPriorityFromCode(tasks)).toBe(priority);
    expect(priorityMarkdown(priority, 'emoji')).toBe(emoji ? ' ' + emoji : '');
    expect(priorityMarkdown(priority, 'dataview')).toBe(emoji ? ' [priority:: ' + priority + ']' : '');
  });
  it('uses none for an unknown provider priority', () => expect(taskPriorityFromCode('unknown')).toBe('none'));
});
