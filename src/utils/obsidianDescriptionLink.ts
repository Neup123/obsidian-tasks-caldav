export type ObsidianLinkFormat = 'raw' | 'markdown';

const rawLink = /^obsidian:\/\/open\?vault=[^\s]+$/;
const markdownLink = /^\[Open in Obsidian\]\(obsidian:\/\/open\?vault=[^\s]+\)$/;

export function stripGeneratedLinks(body: string): string {
  const lines = body.split('\n');
  // Only remove standalone generated links at the description boundaries.
  // Preserve interior links and ordinary prose.
  while (lines.length && (rawLink.test(lines[0]) || markdownLink.test(lines[0]))) {
    lines.shift();
    while (lines[0] === '') lines.shift();
  }
  while (lines.length && (rawLink.test(lines[lines.length - 1]) || markdownLink.test(lines[lines.length - 1]))) {
    lines.pop();
    while (lines[lines.length - 1] === '') lines.pop();
  }
  return lines.join('\n');
}

export function buildLinkedDescription(body: string, url?: string, format: ObsidianLinkFormat = 'raw'): string {
  if (!url) return body;
  const clean = stripGeneratedLinks(body);
  if (format === 'markdown') {
    // Parentheses are legal in URI components but must be escaped in Markdown destinations.
    const link = '[Open in Obsidian](' + url.replace(/\(/g, '%28').replace(/\)/g, '%29') + ')';
    return clean ? clean + '\n\n' + link : link;
  }
  return clean ? url + '\n\n' + clean : url;
}
