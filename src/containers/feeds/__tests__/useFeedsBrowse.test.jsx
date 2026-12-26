/* global globalThis */
import React, { act } from 'react';
import PropTypes from 'prop-types';
import { createRoot } from 'react-dom/client';
import { vi } from 'vitest';

import api from '../../../api';
import useFeedsBrowse from '../useFeedsBrowse';
import apiUtils from '../../../utils/api';

// Whoever is told when a feed changes, as the API's client tells them.
let told = [];

vi.mock('../../../api', () => {
  return {
    default: {
      customFeeds: {
        pinned: vi.fn(),
        discover: vi.fn(),
        editPinned: vi.fn(),
        deleteItem: vi.fn(),
        onChange: vi.fn(),
      },
    },
  };
});

const feed = (id) => { return { id, name: `Feed ${id}` }; };
// As the API's client hands an answer on: every key camelCased.
const answer = (data, pagination) => {
  const body = pagination ? { data, pagination } : { data };
  return Promise.resolve({ data: apiUtils.camelCaseKeys(body) });
};

describe('useFeedsBrowse', () => {
  let box;
  let root;
  let result;
  let alerts;

  // As the store gives them, the same functions on every render.
  const alertSuccess = (message) => { alerts.push(['success', message]); };
  const alertError = (message) => { alerts.push(['error', message]); };

  const List = ({ ownerId, signedIn }) => {
    result = useFeedsBrowse({
      ownerId, signedIn, alertSuccess, alertError,
    });
    return null;
  };

  List.propTypes = { ownerId: PropTypes.number.isRequired, signedIn: PropTypes.bool.isRequired };

  const settled = async () => {
    await act(async () => {
      await new Promise((resolve) => { setTimeout(resolve, 0); });
    });
  };

  const draw = async (ownerId = 7, signedIn = true) => {
    act(() => {
      root.render(<List ownerId={ownerId} signedIn={signedIn} />);
    });
    await settled();
  };

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    alerts = [];
    told = [];
    vi.clearAllMocks();
    api.customFeeds.onChange.mockImplementation((listener) => {
      told.push(listener);
      return () => { told = told.filter((each) => { return each !== listener; }); };
    });
    api.customFeeds.pinned.mockImplementation(() => { return answer([feed(2), feed(3)]); });
    api.customFeeds.discover.mockImplementation(() => {
      return answer([feed(1), feed(2)], { next_start: 20, has_more: true });
    });
    box = document.createElement('div');
    root = createRoot(box);
  });

  afterEach(() => {
    act(() => { root.unmount(); });
  });

  it("reads the first page of the person's feeds, and the feeds on the home page", async () => {
    await draw(7);

    expect(api.customFeeds.discover.mock.calls[0][0])
      .toEqual({ owner: 7, start: 0, limit: 20 });
    expect(result.shown.map((each) => { return each.id; })).toEqual([1, 2]);
    expect(result.hasMore).toBe(true);
    expect(result.isLoading).toBe(false);
    expect(result.pinned.map((each) => { return each.id; })).toEqual([2, 3]);
    expect(result.placeOf(feed(2))).toBe(0);
    expect(result.placeOf(feed(1))).toBe(-1);
  });

  it('asks a visitor for no home page', async () => {
    await draw(7, false);

    expect(api.customFeeds.pinned).not.toHaveBeenCalled();
    expect(result.shown.map((each) => { return each.id; })).toEqual([1, 2]);
    expect(result.hasFailed).toBe(false);
  });

  it('adds the next page where the server says it starts', async () => {
    await draw();
    api.customFeeds.discover.mockImplementation(() => {
      return answer([feed(4)], { has_more: false });
    });

    act(() => { result.more(); });
    await settled();

    expect(api.customFeeds.discover.mock.calls[1][0]).toMatchObject({ start: 20 });
    expect(result.shown.map((each) => { return each.id; })).toEqual([1, 2, 4]);
    expect(result.hasMore).toBe(false);
  });

  it('says the list failed when it could not be read', async () => {
    api.customFeeds.pinned.mockImplementation(() => { return Promise.reject(new Error('down')); });
    await draw();

    expect(result.hasFailed).toBe(true);
  });

  it('reads everything again when a feed changes anywhere, and stops listening when gone', async () => {
    await draw();
    expect(told).toHaveLength(1);

    api.customFeeds.discover.mockImplementation(() => { return answer([feed(5)], {}); });
    await act(async () => { told[0](); });
    await settled();
    expect(result.shown.map((each) => { return each.id; })).toEqual([5]);

    act(() => { root.unmount(); });
    expect(told).toHaveLength(0);
    root = createRoot(box);
  });

  it('puts a feed on the home page, holding the buttons while it does', async () => {
    api.customFeeds.editPinned.mockImplementation(() => { return Promise.resolve({}); });
    await draw();

    act(() => { result.pin(feed(1), true); });
    expect(result.waiting).toBe(true);
    await settled();

    expect(api.customFeeds.editPinned.mock.calls[0]).toEqual([feed(1), true]);
    expect(alerts[0][0]).toBe('success');
    expect(result.waiting).toBe(false);
  });

  it('says why a delete was refused', async () => {
    api.customFeeds.deleteItem.mockImplementation(() => { return Promise.resolve({}); });
    await draw();

    act(() => { result.deleteItem(feed(1)); });
    await settled();
    expect(alerts[0][0]).toBe('success');

    api.customFeeds.deleteItem.mockImplementation(() => { return Promise.reject(new Error('down')); });
    act(() => { result.deleteItem(feed(2)); });
    await settled();
    expect(alerts[alerts.length - 1][0]).toBe('error');
    expect(result.waiting).toBe(false);
  });
});
