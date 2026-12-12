/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { combineReducers, legacy_createStore as createStore } from 'redux';
import { ThemeProvider, createTheme } from '@mui/material/styles';

import EditForm from '../EditForm';
import i18n from '../../../languages';
import form from '../../../utils/form';

// A draft timeline's order, in its Edit form (the user, 2026-12-11).
describe('Edit form, a draft timeline\'s order', () => {
  let box;
  let root;
  let changes;

  // Somebody signed out, so that nothing asks whether their posts go to
  // Bluesky.
  const store = () => {
    return createStore(combineReducers({
      session: () => { return { viewer: { id: 0 }, isAuthenticated: false }; },
    }));
  };

  const draw = (props) => {
    act(() => {
      root.render(
        <ThemeProvider theme={createTheme()}>
          <Provider store={store()}>
            <EditForm
              medium={{
                id: 9, type: 'node.medium.curation-service.timeline.v1', title: 'The Belt, by year', content: '', draft: true, newestFirst: false,
              }}
              fields={form.createFormFields(['title', 'content'])}
              handleOnChange={(event) => { changes.push(event.target); }}
              handleOnSubmit={() => {}}
              handleCancel={() => {}}
              isFetching={false}
              bodyOptional
              {...props}
            />
          </Provider>
        </ThemeProvider>,
      );
    });
  };

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    changes = [];
    box = document.createElement('div');
    document.body.appendChild(box);
    root = createRoot(box);
  });

  afterEach(() => {
    act(() => { root.unmount(); });
    box.remove();
    document.body.innerHTML = '';
  });

  it('asks nothing of the order where it is not a draft timeline', () => {
    draw({});
    expect(box.textContent).not.toContain(i18n.t('timelines:order.label'));
  });

  it('shows the order it is in, and says the one chosen', () => {
    draw({ orderable: true });
    expect(box.textContent).toContain(i18n.t('timelines:order.label'));
    const select = [...box.querySelectorAll('[role=combobox]')].find((each) => {
      return each.textContent === i18n.t('timelines:order.oldest');
    });
    expect(select).toBeTruthy();
    act(() => { select.dispatchEvent(new window.MouseEvent('mousedown', { bubbles: true })); });
    const newest = [...document.querySelectorAll('[role=option]')].find((each) => {
      return each.textContent === i18n.t('timelines:order.newest');
    });
    act(() => { newest.click(); });
    expect(changes).toEqual([expect.objectContaining({ name: 'newestFirst', value: true })]);
  });
});
