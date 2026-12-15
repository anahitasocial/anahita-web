/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';

import i18n from '../../languages';
import utils from '../../utils';
import timeAgo from '../../utils/timeAgo';
import PostDate from '../PostDate';
import ViewPostButton from '../ViewPostButton';

const post = { id: 166613, type: 'node.medium.photo-service.photo.v1' };

// THE RULE THIS GUARDS (the user, 2026-12-14): a post's date is the way to
// its own page, seen as a link with no hover, named for where it goes; a
// light box has a page icon too, for everybody, but not on that page.
describe('the way to a post\'s own page', () => {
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

  const draw = async (at, children) => {
    await act(async () => {
      root.render(
        <MemoryRouter key={at} initialEntries={[at]}>
          <ThemeProvider theme={createTheme()}>
            {children}
          </ThemeProvider>
        </MemoryRouter>,
      );
    });
  };

  it('is the date, underlined, a time in it, named for where it goes', async () => {
    const createdAt = '2026-12-01T10:00:00Z';
    await draw('/', <PostDate to="/photos/166613/" date={createdAt} />);
    const link = box.querySelector('a');
    expect(link.getAttribute('href')).toBe('/photos/166613/');
    expect(link.className).toContain('underlineAlways');
    expect(link.querySelector('time').getAttribute('datetime')).toBe('2026-12-01T10:00:00.000Z');
    expect(link.textContent).toBe(timeAgo(createdAt));
    expect(link.getAttribute('aria-label'))
      .toBe(i18n.t('commons:dateLink.post', { when: timeAgo(createdAt) }));
    // Not in a title, which a touch screen never shows.
    expect(link.getAttribute('title')).toBeNull();
  });

  it('takes a date already in words, and names a reply as one', async () => {
    await draw('/', <PostDate to="/notes/1/" dateTime="2345-06" words="June 2345" what="reply" />);
    const link = box.querySelector('a');
    expect(link.querySelector('time').getAttribute('datetime')).toBe('2345-06');
    expect(link.getAttribute('aria-label'))
      .toBe(i18n.t('commons:dateLink.reply', { when: 'June 2345' }));
  });

  it('has a page icon to the post from anywhere else, View its name', async () => {
    await draw('/collections/12/', <ViewPostButton post={post} />);
    const link = box.querySelector('a');
    expect(link.getAttribute('aria-label')).toBe(i18n.t('actions:view'));
    expect(link.getAttribute('href')).toBe(utils.node.getURL(post));
  });

  it('has none on the post\'s own page, by its slug or not', async () => {
    await draw(utils.node.getURL(post), <ViewPostButton post={post} />);
    expect(box.querySelector('a')).toBeNull();
    await draw('/photos/166613-a-title/', <ViewPostButton post={post} />);
    expect(box.querySelector('a')).toBeNull();
    await draw('/photos/1666130/', <ViewPostButton post={post} />);
    expect(box.querySelector('a')).not.toBeNull();
  });
});
