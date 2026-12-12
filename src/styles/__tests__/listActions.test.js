/* eslint-env jest */
import styles from '..';

// A list item's action is in the row's flow, at its end, so a long name is
// cut short before it, whatever the button says. MUI's own places it over
// the row with 48 pixels kept for it, and "Follow" ran over names.
const ACTION = '& > .MuiListItemSecondaryAction-root';
const BUTTON = '& > .MuiListItemButton-root';

const rowOf = (ownerState) => {
  const theme = styles(false);
  return theme.components.MuiListItem.styleOverrides.root({ ownerState, theme });
};

describe('a list item\'s action', () => {
  it('takes its own room at the end of the row', () => {
    const row = rowOf({ secondaryAction: 'Follow', disablePadding: true });
    expect(row[ACTION]).toMatchObject({ position: 'static', transform: 'none', flexShrink: 0 });
    expect(row[ACTION].marginRight).toBe('16px');
    expect(row[BUTTON].paddingRight).toBe('16px');
  });

  it('leaves the row its gutter, not 48 pixels', () => {
    expect(rowOf({ secondaryAction: 'Follow' }).paddingRight).toBe('16px');
    expect(rowOf({ secondaryAction: 'Follow', disableGutters: true }).paddingRight).toBe(0);
  });

  it('changes nothing in a row without one', () => {
    expect(rowOf({})).toEqual({});
  });
});
