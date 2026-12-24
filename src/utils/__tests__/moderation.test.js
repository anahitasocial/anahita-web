/* eslint-env jest */
import { toRequest } from '../moderation';

describe('toRequest', () => {
  it('sends only what was said, trimmed', () => {
    expect(toRequest({ reason: '  Spam ', rule: '' })).toEqual({ reason: 'Spam' });
    expect(toRequest({ reason: '', rule: 'Be kind' })).toEqual({ rule: 'Be kind' });
  });

  it('sends nothing when nothing was said', () => {
    expect(toRequest(null)).toEqual({});
    expect(toRequest({ reason: '   ', rule: '' })).toEqual({});
  });
});
