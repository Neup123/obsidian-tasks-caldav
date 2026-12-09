import { buildLinkedDescription, stripGeneratedLinks } from './obsidianDescriptionLink';
const url = 'obsidian://open?vault=Notes&file=Tasks.md';
describe('Obsidian description links', () => {
  it('appends a bare URL by default', () => {
    expect(buildLinkedDescription('Notes', url)).toBe('Notes\n\n' + url);
    expect(buildLinkedDescription('', url)).toBe(url);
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
  it.each(['raw', 'markdown'] as const)('preserves authored boundary whitespace in %s mode', format => {
    const body = '\n\nNotes\n\n';
    const linked = buildLinkedDescription(body, url, format);
    expect(stripGeneratedLinks(linked)).toBe(body);
    expect(buildLinkedDescription(linked, url, format)).toBe(linked);
  });
  it('migrates a legacy prefix and switches formats without duplicates', () => {
    const legacy = url + '\n\nNotes';
    const raw = buildLinkedDescription(legacy, url, 'raw');
    const markdown = buildLinkedDescription(raw, url, 'markdown');
    expect(raw).toBe('Notes\n\n' + url);
    expect(markdown).toBe('Notes\n\n[Open in Obsidian](' + url + ')');
    expect(buildLinkedDescription(markdown, url, 'raw')).toBe(raw);
    expect(stripGeneratedLinks(url + '\n\n\nNotes\n\n')).toBe('\nNotes\n\n');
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
