import { chooseTaskSource, validTime, validDuration, durationMarkdown, dependencyIds } from './taskSource';
describe('task source', () => {
  it('preserves Tasks in auto and falls back only to enabled Abyss', () => {
    expect(chooseTaskSource('auto', true, true)).toBe('tasks');
    expect(chooseTaskSource('auto', false, true)).toBe('abyss');
    expect(chooseTaskSource('auto', false, false)).toBeNull();
    expect(chooseTaskSource('abyss', true, false)).toBeNull();
    expect(chooseTaskSource('tasks', false, true)).toBeNull();
  });
  it('validates extended fields and formats duration', () => {
    expect(validTime('23:59')).toBe('23:59');
    expect(validTime('24:00')).toBeNull();
    expect(validDuration(90)).toBe(90);
    expect(validDuration(-1)).toBeNull();
    expect(durationMarkdown(90)).toBe('1h30m');
    expect(dependencyIds('- [ ] child ⛔ a,b')).toEqual(['a','b']);
    expect(dependencyIds('- [ ] child [dependsOn:: a, b]')).toEqual(['a','b']);
  });
});
