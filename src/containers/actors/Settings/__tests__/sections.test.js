/**
 * @jest-environment node
 */
/* eslint-env jest */
import fs from 'fs';
import path from 'path';
import {
  getPersonSections,
  getGroupTabs,
  getGroupDangerItems,
  ITEMS,
} from '../sections';

// Every tab a section builder can return must have a panel to render.
//
// A key with no entry in the panel map renders `undefined`: the tab appears,
// the person clicks it, and the body is empty. No error, no warning, nothing in
// the console — it just looks broken.
//
// That is not hypothetical. Archive and disable were added to getGroupTabs and
// to the PERSON panel map, and the edit meant for the group map matched inside
// the person one instead — because "    [ITEMS.DELETE]" is a substring of
// "      [ITEMS.DELETE]". The person map ended up with the entries twice and
// the group map with neither, so both group tabs opened onto nothing.
//
// Read out of the source rather than by rendering, because rendering these
// panels means a store, a router and a session. The question here is only
// whether the two lists agree.
const indexSource = fs.readFileSync(
  path.join(__dirname, '..', 'panels.jsx'),
  'utf8',
);

// The keys assigned in a panel map, e.g. "[ITEMS.DELETE]: <ActorDelete />".
const panelKeysIn = (source, mapName) => {
  const start = source.indexOf(`const ${mapName} = {`);
  if (start === -1) {
    throw new Error(`could not find ${mapName} in panels.jsx`);
  }
  const end = source.indexOf('};', start);
  const body = source.slice(start, end);

  return [...body.matchAll(/\[ITEMS\.([A-Z_]+)\]:/g)].map((m) => {
    return m[1];
  });
};

const keyNameFor = (value) => {
  return Object.keys(ITEMS).find((name) => {
    return ITEMS[name] === value;
  });
};

describe('settings tabs and panels agree', () => {
  it('every person section item has a panel', () => {
    const panelKeys = panelKeysIn(indexSource, 'panels');
    const sections = getPersonSections({
      isViewer: true,
      canDelete: true,
      isAdmin: true,
      hasDecisions: true,
    });

    sections.forEach((section) => {
      section.items.forEach((item) => {
        const name = keyNameFor(item.key);
        expect(panelKeys).toContain(name);
      });
    });
  });

  it('every group tab has a panel', () => {
    const panelKeys = panelKeysIn(indexSource, 'groupPanels');
    const tabs = getGroupTabs({ canDelete: true, isAdmin: true, hasDecisions: true });

    tabs.forEach((tab) => {
      const name = keyNameFor(tab.key);
      expect(panelKeys).toContain(name);
    });
  });

  // The Danger panel renders its actions itself, so each of those needs a
  // component in that map too — a missing one is the same empty body, one
  // level down.
  it('every Danger zone action has a component', () => {
    // Anchored inside groupPanels rather than at the first [ITEMS.DANGER] in
    // the file. ITEM_ICONS carries that key too and is declared above, so a
    // search from the top sliced the icon map — a one-line block naming a
    // component for none of the three actions.
    const mapStart = indexSource.indexOf('const groupPanels = {');
    const start = indexSource.indexOf('[ITEMS.DANGER]:', mapStart);
    const end = indexSource.indexOf('};', start);
    const dangerBlock = indexSource.slice(start, end);

    getGroupDangerItems({
      canDelete: true,
      isAdmin: true,
      isSuperAdmin: true,
      canCancel: true,
    }).forEach((item) => {
      expect(dangerBlock).toContain(`[ITEMS.${keyNameFor(item.key)}]:`);
    });
  });

  // A duplicate is harmless at runtime — the last wins — but it means an edit
  // landed somewhere other than where it was aimed, which is how the group map
  // came to be missing its entries.
  it('no panel map assigns the same key twice', () => {
    ['panels', 'groupPanels'].forEach((mapName) => {
      const keys = panelKeysIn(indexSource, mapName);
      expect(keys).toHaveLength(new Set(keys).size);
    });
  });

  // The three lifecycle actions live behind ONE Danger tab rather than three
  // tabs of their own. A tab strip reads as a list of equals, and choosing
  // between disable, archive and delete means comparing them — which you
  // cannot do across three places.
  it('groups get one Danger tab, not three lifecycle tabs', () => {
    const tabs = getGroupTabs({ canDelete: true, isAdmin: true }).map((t) => {
      return t.key;
    });

    expect(tabs).toContain(ITEMS.DANGER);
    expect(tabs).not.toContain(ITEMS.DISABLE);
    expect(tabs).not.toContain(ITEMS.ARCHIVE);
    expect(tabs).not.toContain(ITEMS.DELETE);
  });

  // A group goes on the fediverse from its Federated tab (anahita-services
  // roadmap row 73); an event does not go there.
  it('a group has a Federated tab, an event none', () => {
    const keys = (isEvent) => {
      return getGroupTabs({ canDelete: true, isAdmin: true, isEvent }).map((t) => {
        return t.key;
      });
    };

    expect(keys(false)).toContain(ITEMS.FEDIVERSE);
    expect(keys(true)).not.toContain(ITEMS.FEDIVERSE);
  });

  it('the Danger zone holds disable, archive and delete in that order', () => {
    const items = getGroupDangerItems({ canDelete: true, isAdmin: true }).map((i) => {
      return i.key;
    });

    // Ordered by how reversible each is, not by how severe it sounds.
    expect(items).toEqual([ITEMS.DISABLE, ITEMS.ARCHIVE, ITEMS.DELETE]);
  });

  // Delete permanently: no thirty days, so it is a super administrator's
  // alone, it comes last, and it is never offered on their own profile.
  describe('delete permanently', () => {
    const dangerKeys = (who) => {
      const danger = getPersonSections({ canDelete: true, isAdmin: true, ...who })
        .find((section) => {
          return section.key === 'danger';
        });
      return danger.items.map((item) => {
        return item.key;
      });
    };

    it('is the last action a super administrator sees on somebody else', () => {
      expect(dangerKeys({ isViewer: false, isSuperAdmin: true }))
        .toEqual([ITEMS.DISABLE, ITEMS.ARCHIVE, ITEMS.DELETE, ITEMS.PURGE]);
    });

    it('is not offered to an administrator, or on your own profile', () => {
      expect(dangerKeys({ isViewer: false, isSuperAdmin: false })).not.toContain(ITEMS.PURGE);
      expect(dangerKeys({ isViewer: true, isSuperAdmin: true })).not.toContain(ITEMS.PURGE);
    });

    it('is the last action on a group, for a super administrator only', () => {
      const keys = (isSuperAdmin) => {
        return getGroupDangerItems({ canDelete: true, isAdmin: true, isSuperAdmin })
          .map((item) => {
            return item.key;
          });
      };

      expect(keys(true)).toEqual([ITEMS.DISABLE, ITEMS.ARCHIVE, ITEMS.DELETE, ITEMS.PURGE]);
      expect(keys(false)).not.toContain(ITEMS.PURGE);
    });

    it('has a panel on both pages', () => {
      expect(panelKeysIn(indexSource, 'panels')).toContain('PURGE');

      const mapStart = indexSource.indexOf('const groupPanels = {');
      const start = indexSource.indexOf('[ITEMS.DANGER]:', mapStart);
      const dangerBlock = indexSource.slice(start, indexSource.indexOf('};', start));
      expect(dangerBlock).toContain('[ITEMS.PURGE]:');
    });
  });

  it('drops the Danger tab when none of its actions apply', () => {
    const tabs = getGroupTabs({ canDelete: false, isAdmin: false }).map((t) => {
      return t.key;
    });

    expect(tabs).not.toContain(ITEMS.DANGER);
  });

  // The tab must survive if ANY of its actions applies, or that action becomes
  // unreachable.
  it('keeps the Danger tab when only one action applies', () => {
    const adminOnly = getGroupTabs({ canDelete: false, isAdmin: true }).map((t) => {
      return t.key;
    });
    expect(adminOnly).toContain(ITEMS.DANGER);
    expect(getGroupDangerItems({ canDelete: false, isAdmin: true }).map((i) => {
      return i.key;
    })).toEqual([ITEMS.DISABLE]);

    const deleteOnly = getGroupTabs({ canDelete: true, isAdmin: false }).map((t) => {
      return t.key;
    });
    expect(deleteOnly).toContain(ITEMS.DANGER);
    expect(getGroupDangerItems({ canDelete: true, isAdmin: false }).map((i) => {
      return i.key;
    })).toEqual([ITEMS.ARCHIVE, ITEMS.DELETE]);
  });
});

describe('an event\'s Danger zone', () => {
  const keys = (options) => {
    return getGroupDangerItems(options).map((item) => {
      return item.key;
    });
  };

  it('has calling the event off, first', () => {
    expect(keys({ canDelete: true, isAdmin: true, canCancel: true })[0]).toBe(ITEMS.CANCEL);
  });

  it('has none of it for a group', () => {
    expect(keys({ canDelete: true, isAdmin: true })).not.toContain(ITEMS.CANCEL);
  });

  it('is there for whoever may only call it off', () => {
    const tabs = getGroupTabs({ canDelete: false, isAdmin: false, canCancel: true }).map((tab) => {
      return tab.key;
    });

    expect(tabs).toContain(ITEMS.DANGER);
    expect(keys({ canDelete: false, isAdmin: false, canCancel: true })).toEqual([ITEMS.CANCEL]);
    expect(getGroupTabs({ canDelete: false, isAdmin: false }).map((tab) => {
      return tab.key;
    })).not.toContain(ITEMS.DANGER);
  });
});

// A group, event or website scheduled for deletion offers only the way back,
// Restore on the Delete card, and removing it for good (the user,
// 2026-10-18).
describe('getGroupDangerItems for a profile scheduled for deletion', () => {
  it('keeps only Delete, which shows Restore, and Purge for a super administrator', () => {
    const keys = (isSuperAdmin) => {
      return getGroupDangerItems({
        canDelete: true,
        isAdmin: true,
        isSuperAdmin,
        canCancel: true,
        isDeleted: true,
      }).map((item) => {
        return item.key;
      });
    };
    expect(keys(false)).toEqual([ITEMS.DELETE]);
    expect(keys(true)).toEqual([ITEMS.DELETE, ITEMS.PURGE]);
  });
});

// The Decisions tab (roadmap row 158 of anahita-services) is there only
// when the administrators decided something, and a person's only on their
// own settings.
describe('the Decisions tab', () => {
  const keys = (list) => { return list.map((each) => { return each.key; }); };

  it('is a person\'s own, and only when there is a decision', () => {
    const own = { isViewer: true, canDelete: true, isAdmin: false };
    expect(keys(getPersonSections(own))).not.toContain('decisions');
    expect(keys(getPersonSections({ ...own, hasDecisions: true }))).toContain('decisions');
    expect(keys(getPersonSections({ ...own, isViewer: false, hasDecisions: true })))
      .not.toContain('decisions');
  });

  it('is a group\'s, an event\'s and a channel\'s, only when there is a decision', () => {
    expect(keys(getGroupTabs({ canDelete: true, isAdmin: false }))).not.toContain('decisions');
    expect(keys(getGroupTabs({ canDelete: true, isAdmin: false, hasDecisions: true })))
      .toContain('decisions');
    expect(keys(getGroupTabs({
      canDelete: true, isAdmin: false, isEvent: true, hasDecisions: true,
    }))).toContain('decisions');
    expect(keys(getGroupTabs({
      canDelete: true, isAdmin: false, isChannel: true, hasDecisions: true,
    }))).toContain('decisions');
  });
});
