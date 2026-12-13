/* eslint-env jest */
import palettes from '../palettes';
import NEUTRALS from '../neutrals';
import {
  contrast, readable, readablePalette, MIN_RATIO,
} from '../readable';

const LIGHT = [NEUTRALS.light.default, NEUTRALS.light.paper];
const DARK = [NEUTRALS.dark.default, NEUTRALS.dark.paper];

describe('readable colours (row 148)', () => {
  it('leaves a colour that reads already as it is', () => {
    expect(readable('#1F2328', LIGHT, false)).toBe('#1F2328');
    expect(readable('#E6E8EB', DARK, true)).toBe('#E6E8EB');
  });

  it('makes every palette read as text in both modes', () => {
    palettes.forEach((each) => {
      ['primary', 'secondary'].forEach((key) => {
        const light = readable(each.light[key], LIGHT, false);
        const dark = readable(each.dark[key], DARK, true);
        LIGHT.forEach((ground) => {
          expect(contrast(light, ground)).toBeGreaterThanOrEqual(MIN_RATIO);
        });
        DARK.forEach((ground) => {
          expect(contrast(dark, ground)).toBeGreaterThanOrEqual(MIN_RATIO);
        });
      });
    });
  });

  it('lightens in dark mode and darkens in light mode', () => {
    const yellow = '#E0A100';
    expect(contrast(readable(yellow, LIGHT, false), '#000000')).toBeLessThan(contrast(yellow, '#000000'));
    const blue = '#6E9BE6';
    expect(contrast(readable(blue, DARK, true), '#FFFFFF')).toBeLessThan(contrast(blue, '#FFFFFF'));
  });

  it('changes only primary and secondary, and nothing that is not a hex colour', () => {
    const out = readablePalette({ primary: { main: '#E0A100' }, error: { main: '#E0A100' }, secondary: { main: 'rgb(1,2,3)' } }, LIGHT, false);
    expect(out.error.main).toBe('#E0A100');
    expect(out.secondary.main).toBe('rgb(1,2,3)');
    expect(out.primary.main).not.toBe('#E0A100');
  });
});

describe('the theme and the OS setting', () => {
  it('keeps the palettes as they are, unless more contrast is asked for', async () => {
    const { default: styles } = await import('..');
    const bauhaus = palettes.find((palette) => { return palette.id === 'bauhaus-blue-yellow'; });
    expect(styles(false, bauhaus, undefined).palette.secondary.main).toBe(bauhaus.light.secondary);
    const more = styles(false, bauhaus, undefined, true).palette.secondary.main;
    expect(contrast(more, NEUTRALS.light.paper)).toBeGreaterThanOrEqual(MIN_RATIO);
    expect(styles(true, bauhaus, undefined, true).anahita.moreContrast).toBe(true);
  });
});
