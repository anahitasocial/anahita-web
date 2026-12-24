import captionFiles from '../captionFiles';

// Roadmap row 231: a caption file's language read from its name, as video
// editors and downloaders name them, else the post's.
describe('captionFiles.languageOf', () => {
  const of = (name) => { return captionFiles.languageOf(new File([''], name), 'en'); };

  it('reads the language a name says', () => {
    expect(of('holden.fr.srt')).toBe('fr');
    expect(of('holden.pt-BR.vtt')).toBe('pt');
    expect(of('holden.DE.vtt')).toBe('de');
  });

  it('takes the post’s where the name says none', () => {
    expect(of('holden.srt')).toBe('en');
    expect(of('season.one.vtt')).toBe('en');
    expect(of('holden.1080p.vtt')).toBe('en');
  });

  it('knows a caption file by its name', () => {
    expect(captionFiles.isCaptionFile(new File([''], 'a.VTT'))).toBe(true);
    expect(captionFiles.isCaptionFile(new File([''], 'a.txt'))).toBe(false);
    expect(captionFiles.sizeOf(20000)).toBe('20 KB');
    expect(captionFiles.sizeOf(1024 * 1024)).toBe('1 MB');
  });
});
