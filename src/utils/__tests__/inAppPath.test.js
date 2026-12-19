import inAppPath from '../inAppPath';

const ORIGIN = 'https://banu.social.example';

describe('inAppPath', () => {
  it('keeps a page of the app, by its path or its full address', () => {
    expect(inAppPath('/@rastin/', ORIGIN)).toBe('/@rastin/');
    expect(inAppPath('/notes/42/?lightbox=1#replies', ORIGIN)).toBe('/notes/42/?lightbox=1#replies');
    expect(inAppPath(`${ORIGIN}/hashtags/caturday`, ORIGIN)).toBe('/hashtags/caturday');
  });

  it('leaves another site, an email and a phone number to the browser', () => {
    expect(inAppPath('https://social.example/@someone', ORIGIN)).toBeNull();
    expect(inAppPath('//social.example/@someone', ORIGIN)).toBeNull();
    expect(inAppPath('mailto:someone@social.example', ORIGIN)).toBeNull();
    expect(inAppPath('tel:+15550100', ORIGIN)).toBeNull();
    expect(inAppPath('#replies', ORIGIN)).toBeNull();
  });

  it('leaves what the server answers itself to the browser', () => {
    expect(inAppPath('/@rastin.rss', ORIGIN)).toBeNull();
    expect(inAppPath('/hashtags/caturday.rss', ORIGIN)).toBeNull();
    expect(inAppPath('/_shell/image/hashtag-caturday', ORIGIN)).toBeNull();
    expect(inAppPath('/.well-known/nodeinfo', ORIGIN)).toBeNull();
    expect(inAppPath('/media/photo.jpg', ORIGIN)).toBeNull();
  });

  it('is null for nothing at all', () => {
    expect(inAppPath(undefined, ORIGIN)).toBeNull();
    expect(inAppPath('', ORIGIN)).toBeNull();
  });
});
