import { describe, it, expect } from 'vitest';
import messages from '../messages';

// WHAT THIS GUARDS (row 123): the viewer's name is marked where a message
// mentions them, as message-service reads a mention, and nowhere else.
describe('linkParts with a mention', () => {
  const marked = (text) => {
    return messages.linkParts(text, 'worf').filter((part) => { return part.mention; })
      .map((part) => { return part.text; });
  };

  it('marks the viewer, whatever the case', () => {
    expect(marked('@worf look')).toEqual(['@worf']);
    expect(marked('hi @Worf.')).toEqual(['@Worf']);
  });

  it('marks nobody else, nor somebody elsewhere by the same name', () => {
    expect(marked('@worfx and @dax')).toEqual([]);
    expect(marked('@worf@social.example')).toEqual([]);
    expect(marked('@worf.bsky.social')).toEqual([]);
    expect(marked('mail worf@example.org')).toEqual([]);
  });

  it('keeps every word', () => {
    const text = 'see https://example.org @worf, then';
    expect(messages.linkParts(text, 'worf').map((part) => { return part.text; }).join('')).toEqual(text);
  });
});
