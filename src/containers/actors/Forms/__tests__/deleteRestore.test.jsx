/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { legacy_createStore as createStore } from 'redux';

import ActorDeleteForm from '../Delete';

// THE RULE THIS GUARDS: a group the server's administrators deleted is
// appealed, not restored, by its admins; one its admins deleted they
// restore themselves (roadmap row 158 of anahita-services, item 8b).
describe('a deleted group, in its Danger zone', () => {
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

  const group = {
    id: 42,
    name: 'Ten Forward',
    alias: 'ten-forward',
    type: 'node.actor.group-service.group.v1',
    deletedAt: '2026-12-24T10:00:00Z',
  };

  const draw = (props) => {
    const store = createStore(() => { return { app: { nodeInfo: {} } }; });
    act(() => {
      root.render(
        <Provider store={store}>
          <ActorDeleteForm
            namespace="groups"
            actor={group}
            fields={{ alias: { value: '', error: '' } }}
            isFetching={false}
            handleOnChange={() => {}}
            handleOnSubmit={() => {}}
            handleOnRestore={props.onRestore || (() => {})}
            {...props}
          />
        </Provider>,
      );
    });
  };

  const buttons = () => {
    return Array.from(box.querySelectorAll('button')).map((each) => { return each.textContent; });
  };

  it('offers Restore when its admins deleted it', () => {
    draw({});
    expect(buttons()).toEqual(['Restore this group']);
  });

  it('offers Appeal, not Restore, when the administrators deleted it', () => {
    const onAppeal = vi.fn();
    draw({ byAdministrators: true, onAppeal });
    expect(box.textContent).toContain('The server’s administrators deleted this group.');
    expect(buttons()).toEqual(['Appeal']);
    act(() => { box.querySelector('button').click(); });
    expect(onAppeal).toHaveBeenCalled();
  });
});
