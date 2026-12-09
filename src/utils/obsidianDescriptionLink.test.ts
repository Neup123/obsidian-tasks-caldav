import { buildLinkedDescription, stripGeneratedLinks } from './obsidianDescriptionLink';
const url = 'obsidian://open?vault=Notes&file=Tasks.md';
describe('Obsidian description links', () => {
  it('keeps legacy format by default', () => {
    expect(buildLinkedDescription('Notes', url)).toBe(url + '\n\nNotes');
  });
  it('appends a Markdown paragraph and handles empty notes', () => {
    expect(buildLinkedDescription('Notes', url, 'markdown')).toBe('Notes\n\n[Open in Obsidian](' + url + ')');
    expect(buildLinkedDescription('', url, 'markdown')).toBe('[Open in Obsidian](' + url + ')');
  });
  it('round trips and does not duplicate links', () => {
    const linked = buildLinkedDescription('Notes', url, 'markdown');
    expect(stripGeneratedLinks(linked)).toBe('Notes');
    expect(buildLinkedDescription(linked, url, 'markdown')).toBe(linked);
    expect(stripGeneratedLinks(url + '\n\nNotes')).toBe('Notes');
  });
  it('preserves ordinary prose and interior links', () => {
    expect(stripGeneratedLinks('See ' + url + ' for details')).toBe('See ' + url + ' for details');
    expect(stripGeneratedLinks('Before\n' + url + '\nAfter')).toBe('Before\n' + url + '\nAfter');
    expect(buildLinkedDescription('Notes')).toBe('Notes');
  });
  it('escapes parentheses in Markdown destinations', () => {
    expect(buildLinkedDescription('', url + '(1)', 'markdown')).toContain('%281%29');
  });
});
