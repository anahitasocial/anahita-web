/* global globalThis */
import React, { act } from 'react';
import PropTypes from 'prop-types';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, useLocation } from 'react-router-dom';

import useLightboxParam, { pageOf } from '../useLightboxParam';

// The post open in the lightbox, in the address (the user, 2026-12-11).
describe('useLightboxParam', () => {
  let box;
  let root;
  let result;
  let where;

  const Probe = ({ enabled }) => {
    result = useLightboxParam(enabled);
    where = useLocation();
    return null;
  };

  Probe.propTypes = { enabled: PropTypes.bool.isRequired };

  const mount = (address, enabled = true) => {
    act(() => {
      root.render(
        <MemoryRouter initialEntries={[address]}>
          <Probe enabled={enabled} />
        </MemoryRouter>,
      );
    });
  };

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

  it('reads the post and its photo, counted from 1, from the address', () => {
    mount('/collections/1?view=masonry&lightbox=42&photo=3');
    expect(result.id).toBe(42);
    expect(result.photo).toBe(2);
  });

  it('is closed with nothing in the address', () => {
    mount('/collections/1');
    expect(result.id).toBe(null);
    expect(result.photo).toBe(0);
  });

  it('opens, steps and closes in the address, keeping the rest of it', () => {
    mount('/collections/1?view=masonry');
    act(() => { result.open(42); });
    expect(where.search).toBe('?view=masonry&lightbox=42');
    act(() => { result.open(43, 1); });
    expect(where.search).toBe('?view=masonry&lightbox=43&photo=2');
    act(() => { result.close(); });
    expect(where.search).toBe('?view=masonry');
    expect(result.id).toBe(null);
  });

  it('keeps it to itself in a dialog, whose address is the page\'s', () => {
    mount('/collections/1?lightbox=42', false);
    expect(result.id).toBe(null);
    act(() => { result.open(7, 2); });
    expect(result.id).toBe(7);
    expect(result.photo).toBe(2);
    expect(where.search).toBe('?lightbox=42');
  });
});

// THE RULE THIS GUARDS (the user, 2026-12-17): opening, stepping and
// closing the light box over a list leaves the reader where they were in
// it; the routes take the page to its top only when the page changes.
describe('pageOf', () => {
  it('is the same page with the light box open or closed over it', () => {
    const page = pageOf('/search', '?q=ceres');
    expect(pageOf('/search', '?q=ceres&lightbox=41')).toBe(page);
    expect(pageOf('/search', '?q=ceres&lightbox=41&photo=2')).toBe(page);
  });

  it('is another page with another search or path', () => {
    expect(pageOf('/search', '?q=tycho')).not.toBe(pageOf('/search', '?q=ceres'));
    expect(pageOf('/hashtags/ceres', '')).not.toBe(pageOf('/search', ''));
  });
});
