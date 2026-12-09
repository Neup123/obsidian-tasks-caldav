import { Marked } from 'marked';

export type NotesFormat = 'markdown' | 'plain';
export interface TaskText { title: string; body: string }

export function notesFormat(value: unknown): NotesFormat {
  return value === 'plain' ? 'plain' : 'markdown';
}

// Protect code spans and escaped characters before applying Obsidian-specific
// transformations. Standard Markdown is parsed by Marked, not a second grammar.
const inlineMarkup = /\\[^\r\n]|(\x60+)(?!\x60)[^\r\n]*?\1(?!\x60)|%%[\s\S]*?%%|!?\[\[([^\]\r\n]+)\]\]|==([^\r\n]+?)==|[ \t]+\^[a-zA-Z0-9-]+(?=\r?$)/gm;

function cleanInline(source: string): string {
  return source.replace(inlineMarkup, (match: string, code?: string, wiki?: string, highlight?: string) => {
    if (match.startsWith('\\') || code) return match;
    if (wiki !== undefined) {
      const separator = wiki.indexOf('|');
      const label = separator >= 0 ? wiki.slice(separator + 1) : wiki.replace(/^#\^?/, '').replace(/#\^?/g, ' › ');
      return label.trim().replace(/[\\\x60*_[\]<>~#]/g, '\\$&');
    }
    return highlight === undefined ? '' : cleanInline(highlight);
  });
}

export function stripObsidianMarkup(source: string): string {
  const fences = /^ {0,3}(\x60{3,}|~{3,})[^\r\n]*(?:\r?\n|$)[\s\S]*?(?:^ {0,3}\1[\x60~]*[ \t]*(?=\r?$)|(?![\s\S]))/gm;
  let result = '';
  let cursor = 0;
  for (const fence of source.matchAll(fences)) {
    const start = fence.index ?? 0;
    result += cleanInline(source.slice(cursor, start)) + fence[0];
    cursor = start + fence[0].length;
  }
  return result + cleanInline(source.slice(cursor));
}

// Render text, not HTML; never resolve, open or fetch any link destination.
const plain = new Marked({
  gfm: true,
  renderer: {
    space() { return '\n'; },
    code({ text }) { return text + '\n'; },
    blockquote({ tokens }) { return this.parser.parse(tokens); },
    heading({ tokens }) { return this.parser.parseInline(tokens) + '\n'; },
    hr() { return '\n'; },
    list({ items }) { return items.map(item => this.parser.parse(item.tokens, item.loose).trimEnd()).join('\n') + '\n'; },
    paragraph({ tokens }) { return this.parser.parseInline(tokens) + '\n'; },
    table({ header, rows }) {
      return [header, ...rows].map(row => row.map(cell => this.parser.parseInline(cell.tokens)).join('\t')).join('\n') + '\n';
    },
    strong({ tokens }) { return this.parser.parseInline(tokens); },
    em({ tokens }) { return this.parser.parseInline(tokens); },
    del({ tokens }) { return this.parser.parseInline(tokens); },
    codespan({ text }) { return text; },
    br() { return '\n'; },
    link({ tokens }) { return this.parser.parseInline(tokens); },
    image({ text, tokens }) { return tokens ? this.parser.parseInline(tokens) : text; },
    html({ text }) { return text.replace(/<!--[\s\S]*?-->|<\/?[a-zA-Z][^>]*>/g, ''); },
    text(token) { return 'tokens' in token && token.tokens ? this.parser.parseInline(token.tokens) : token.text; },
  },
});

export function markdownToPlainText(source: string): string {
  return plain.parse(source, { async: false }).trim();
}

export function projectCaldavText(task: TaskText, format: NotesFormat): TaskText {
  const title = markdownToPlainText(stripObsidianMarkup(task.title)).replace(/\s+/g, ' ').trim();
  const body = stripObsidianMarkup(task.body);
  return { title: title || 'Untitled Task', body: format === 'plain' ? markdownToPlainText(body) : body };
}

export function sameTaskText(a: TaskText, b: TaskText): boolean {
  return a.title === b.title && a.body === b.body;
}
