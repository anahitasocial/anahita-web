/* eslint-env jest */
import mention from '../mention';

const origin = window.location.origin.toString();
const link = (name) => {
  return `[@${name}](${origin}/@${name.toLowerCase()}/)`;
};

describe('the mention filter', () => {
  it('links to the name, whichever kind of profile it is', () => {
    expect(mention('@anahita')).toBe(`[@anahita](${origin}/@anahita/)`);
  });

  it('links somebody here', () => {
    expect(mention('@ana hello')).toBe(`${link('ana')} hello`);
    expect(mention('hello @Ana, and @bob-b.')).toBe(`hello ${link('Ana')}, and ${link('bob-b')}.`);
    expect(mention('one\n@ana')).toBe(`one\n${link('ana')}`);
  });

  it('links somebody on another server to their handle here', () => {
    const alice = `[@alice@mastodon.social](${origin}/@alice@mastodon.social/)`;
    expect(mention('cc @alice@mastodon.social.')).toBe(`cc ${alice}.`);
    expect(mention('@alice@mastodon.social and @ana')).toBe(`${alice} and ${link('ana')}`);
    expect(mention('by @Evan@CoSocial.ca was')).toBe(`by [@Evan@CoSocial.ca](${origin}/@evan@cosocial.ca/) was`);
  });

  it('links a Bluesky handle whole, never somebody here', () => {
    const worf = `[@worf.bsky.social](${origin}/@worf.bsky.social/)`;
    expect(mention('cc @worf.bsky.social.')).toBe(`cc ${worf}.`);
    expect(mention('@Worf.Bsky.Social and @ana')).toBe(`[@Worf.Bsky.Social](${origin}/@worf.bsky.social/) and ${link('ana')}`);
    expect(mention('thanks @worf.')).toBe(`thanks ${link('worf')}.`);
  });

  it('leaves a name with a second @ and no host as written', () => {
    expect(mention('@alice@nowhere and @ana')).toBe(`@alice@nowhere and ${link('ana')}`);
    expect(mention('@alice@mastodon.social-')).toBe('@alice@mastodon.social-');
  });

  it('names nobody in an email address or a link', () => {
    expect(mention('write to ana@example.org')).toBe('write to ana@example.org');
    expect(mention('[her page](https://mastodon.social/@alice)')).toBe('[her page](https://mastodon.social/@alice)');
  });
});
