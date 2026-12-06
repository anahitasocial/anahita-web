/* eslint-env jest */
import {
  typedHashtag, typedHandle, typedTag, putHashtag, putHandle, isFull, appendHashtag,
} from '../hashtagTyping';

describe('typedHashtag', () => {
  it('is what follows the # being typed', () => {
    expect(typedHashtag('Hello #ana')).toBe('ana');
    expect(typedHashtag('#')).toBe('');
    expect(typedHashtag('line\n#école')).toBe('école');
  });

  it('is null away from one', () => {
    expect(typedHashtag('Hello #ana ')).toBeNull();
    expect(typedHashtag('a#b')).toBeNull();
    expect(typedHashtag('')).toBeNull();
  });
});

describe('putHashtag', () => {
  it('puts the hashtag in place of what was typed, a space after it', () => {
    expect(putHashtag('Hi #ana', 7, 'anahita')).toEqual({ text: 'Hi #anahita ', caret: 12 });
  });

  it('takes the rest of a word the caret is in, and keeps a space after it', () => {
    expect(putHashtag('Hi #anxx there', 6, 'anahita')).toEqual({ text: 'Hi #anahita there', caret: 12 });
  });

  it('leaves the text alone away from a hashtag', () => {
    expect(putHashtag('Hi ana', 6, 'anahita')).toEqual({ text: 'Hi ana', caret: 6 });
  });
});

describe('isFull', () => {
  const ten = '#a1 #a2 #a3 #a4 #a5 #a6 #a7 #a8 #a9 #a10';

  it('is false under ten', () => {
    expect(isFull('#a1 #ne', 7, 'ne')).toBe(false);
  });

  it('is true for an eleventh, not for one of the ten again', () => {
    expect(isFull(`${ten} #ne`, ten.length + 4, 'ne')).toBe(true);
    expect(isFull(`${ten} #A1`, ten.length + 4, 'A1')).toBe(false);
  });
});

describe('appendHashtag', () => {
  it('adds to a last line of hashtags, or on a line of its own', () => {
    expect(appendHashtag('Words.\n\n#one', 'two')).toBe('Words.\n\n#one #two');
    expect(appendHashtag('Words.\n', 'two')).toBe('Words.\n\n#two');
    expect(appendHashtag('', 'two')).toBe('#two');
  });
});

describe('typedHandle', () => {
  it('is what follows the @ being typed, a server too', () => {
    expect(typedHandle('Hello @wo')).toBe('wo');
    expect(typedHandle('@')).toBe('');
    expect(typedHandle('Hi @stux@')).toBe('stux@');
    expect(typedHandle('Hi @stux@mstdn.so')).toBe('stux@mstdn.so');
  });

  it('is a Bluesky handle, dots and all', () => {
    expect(typedHandle('Hi @worf.')).toBe('worf.');
    expect(typedHandle('Hi @worf.bsky.so')).toBe('worf.bsky.so');
  });

  it('is null away from one, and in an email address', () => {
    expect(typedHandle('Hello @worf ')).toBeNull();
    expect(typedHandle('write to ana@example')).toBeNull();
    expect(typedHandle('')).toBeNull();
  });
});

describe('typedTag', () => {
  it('says whether a hashtag or a handle is typed', () => {
    expect(typedTag('Hi #ana')).toEqual({ kind: 'hashtag', typed: 'ana' });
    expect(typedTag('Hi @ana')).toEqual({ kind: 'profile', typed: 'ana' });
    expect(typedTag('Hi ana')).toBeNull();
  });
});

describe('putHandle', () => {
  it('puts the whole handle in place of what was typed, a space after it', () => {
    expect(putHandle('Hi @wo', 6, 'worf')).toEqual({ text: 'Hi @worf ', caret: 9 });
    expect(putHandle('Hi @stux@mst', 12, 'stux@mstdn.social'))
      .toEqual({ text: 'Hi @stux@mstdn.social ', caret: 22 });
  });

  it('takes the rest of a handle the caret is in, and keeps a space after it', () => {
    expect(putHandle('Hi @woxx there', 6, 'worf')).toEqual({ text: 'Hi @worf there', caret: 9 });
    expect(putHandle('Hi @worf.bs there', 8, 'worf.bsky.social'))
      .toEqual({ text: 'Hi @worf.bsky.social there', caret: 21 });
  });

  it('leaves the text alone away from a handle', () => {
    expect(putHandle('Hi worf', 7, 'worf')).toEqual({ text: 'Hi worf', caret: 7 });
  });
});
