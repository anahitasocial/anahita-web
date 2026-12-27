/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

import TranslateLine from '../TranslateLine';

const state = (more = {}) => {
  return {
    offered: true,
    translation: null,
    busy: false,
    failed: false,
    translate: vi.fn(),
    showOriginal: vi.fn(),
    ...more,
  };
};

describe('TranslateLine', () => {
  let box;
  let root;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    box = document.createElement('div');
    document.body.appendChild(box);
    root = createRoot(box);
  });

  afterEach(() => {
    act(() => { root.unmount(); });
    box.remove();
  });

  const draw = (given) => {
    act(() => { root.render(<TranslateLine state={given} from="fr" />); });
  };

  it('draws nothing where it is not offered', () => {
    draw(state({ offered: false }));
    expect(box.textContent).toBe('');
  });

  it('offers Translate, which asks for the translation', () => {
    const given = state();
    draw(given);
    const button = box.querySelector('button');
    expect(button.textContent).toBe('Translate');
    act(() => { button.click(); });
    expect(given.translate).toHaveBeenCalled();
  });

  it('says it is translating', () => {
    draw(state({ busy: true }));
    expect(box.textContent).toBe('Translating…');
    expect(box.querySelector('button')).toBeNull();
  });

  it('says what a translation was made from, and goes back', () => {
    const given = state({ translation: { from: 'fr', provider: 'bergamot' } });
    draw(given);
    expect(box.textContent).toBe('Translated from French · Show original');
    act(() => { box.querySelector('button').click(); });
    expect(given.showOriginal).toHaveBeenCalled();
  });

  it('names DeepL where it translated', () => {
    draw(state({ translation: { from: 'fr', provider: 'deepl' } }));
    expect(box.textContent).toContain('Translated from French by DeepL');
  });

  it('says when it could not', () => {
    draw(state({ failed: true }));
    expect(box.textContent).toBe('Translate · It could not be translated now.');
  });
});
