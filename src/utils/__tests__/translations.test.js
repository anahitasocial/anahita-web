import { base, isOffered, languageName } from '../translations';

const languages = { from: ['de', 'en', 'fr', 'pt'], to: ['de', 'en', 'fr', 'pt'] };

describe('translations', () => {
  it('cuts a region off', () => {
    expect(base('pt-BR')).toBe('pt');
    expect(base('')).toBe('');
  });

  it('offers a post in another language the server translates', () => {
    expect(isOffered(languages, 'fr', 'en-CA')).toBe(true);
    expect(isOffered(languages, 'pt-BR', 'de-DE')).toBe(true);
  });

  it('does not offer one in the reader\'s own language, any region', () => {
    expect(isOffered(languages, 'fr-CA', 'fr-FR')).toBe(false);
  });

  it('does not offer one that says no language', () => {
    expect(isOffered(languages, '', 'en-CA')).toBe(false);
    expect(isOffered(languages, 'und', 'en-CA')).toBe(false);
  });

  it('does not offer what the server does not translate', () => {
    expect(isOffered(languages, 'fa', 'en-CA')).toBe(false);
    expect(isOffered(languages, 'fr', 'es-419')).toBe(false);
    expect(isOffered(null, 'fr', 'en-CA')).toBe(false);
  });

  it('names a language in the reader\'s', () => {
    expect(languageName('fr', 'en-CA')).toBe('French');
    expect(languageName('de-DE', 'fr-FR')).toBe('allemand');
  });
});
