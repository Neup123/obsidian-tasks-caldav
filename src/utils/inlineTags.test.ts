import { extractInlineTags, stripInlineTags } from './inlineTags';

describe('inline tags', () => {
  it('does not turn link fragments into tags or remove them from authored text', () => {
    const title = 'Read [[Note#Heading]] [[#Local]] [site](https://example.test/#section) #work';
    expect(stripInlineTags(title)).toBe('Read [[Note#Heading]] [[#Local]] [site](https://example.test/#section)');
    expect(extractInlineTags(title)).toEqual(['work']);
  });
  it('still strips consecutive standalone, nested and international tags', () => {
    const title = '#work/java Read #caf\u00e9 #\ud55c\uad6d #work #42';
    expect(stripInlineTags(title)).toBe('Read #42');
    expect(extractInlineTags(title)).toEqual(['work/java', 'caf\u00e9', '\ud55c\uad6d', 'work']);
  });
});
