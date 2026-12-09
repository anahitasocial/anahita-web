import shortAddress, { SHORT } from '../shortAddress';

describe('a bare address in a post, drawn short', () => {
  it('is its host and the start of its path, then …', () => {
    const href = 'https://www.rastinmehr.com/2021/09/19/the-case-for-mars-by-robert-zubrin/';
    const short = shortAddress(href, href);
    expect(short).toBe('rastinmehr.com/2021/09/19/the…');
    expect(short.length).toBe(SHORT);
  });

  it('drops https:// and www. from one short enough, and leaves the rest', () => {
    expect(shortAddress('https://www.anahita.io', 'https://www.anahita.io')).toBe('anahita.io');
    expect(shortAddress('https://tycho.example/belt', 'https://tycho.example/belt')).toBe('tycho.example/belt');
  });

  it('keeps a link\'s own words, and anything that is not an address', () => {
    expect(shortAddress('my blog', 'https://www.rastinmehr.com/2021/09/19/the-case-for-mars/')).toBeNull();
    expect(shortAddress('tycho.example', 'https://tycho.example')).toBeNull();
    expect(shortAddress('https://ceres.example/a', 'https://eros.example/b')).toBeNull();
    expect(shortAddress('', '')).toBeNull();
  });
});
