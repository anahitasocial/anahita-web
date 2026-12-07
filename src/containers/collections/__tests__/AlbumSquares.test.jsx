/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { vi } from 'vitest';

import AlbumPictures from '../AlbumPictures';

const picture = (name, width, height) => {
  return {
    altText: name, width, height, urls: { medium: { url: `https://example.org/${name}.jpg` } },
  };
};

describe('an album on a narrow screen', () => {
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

  const rocinante = {
    id: 4,
    title: 'Rocinante',
    files: [picture('bow', 800, 1200), picture('stern', 1200, 800)],
  };
  const ganymede = { id: 5, files: [picture('greenhouse', 800, 800)] };

  it('is a grid of squares, in order, without words over them', () => {
    const onView = vi.fn();
    act(() => {
      root.render(<AlbumPictures items={[rocinante, ganymede]} label="Belt" square onView={onView} />);
    });
    const list = box.querySelector('[role=list]');
    expect(list.getAttribute('aria-label')).toBe('Belt');
    const tiles = [...list.querySelectorAll('[role=listitem]')];
    expect(tiles.map((tile) => { return tile.getAttribute('aria-label'); }))
      .toEqual(['bow', 'stern', 'greenhouse']);
    expect(box.querySelector('.MuiImageListItemBar-root')).toBeNull();
    act(() => { tiles[1].click(); });
    expect(onView).toHaveBeenCalledWith(4, 1);
  });

  it('is a grid of as many across as it is given, by choice, on a wide screen', () => {
    act(() => {
      root.render(
        <AlbumPictures items={[rocinante, ganymede]} columns={4} square onView={vi.fn()} />,
      );
    });
    expect(box.querySelectorAll('[role=listitem]')).toHaveLength(3);
    expect(box.querySelector('.MuiImageListItemBar-root')).toBeNull();
  });

  it('is a masonry with its words elsewhere', () => {
    act(() => {
      root.render(<AlbumPictures items={[rocinante]} columns={2} onView={vi.fn()} />);
    });
    expect(box.querySelector('.MuiImageListItemBar-root').textContent).toContain('Rocinante');
  });
});
