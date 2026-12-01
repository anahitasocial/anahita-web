// The Explore page (roadmap row 185): which of its tabs are shown, and
// which is open. Plain functions, so they can be tested without the page.

// In the order they are shown, what people here wrote first (the user,
// 2026-11-30). People always: a site has somebody.
const TABS = ['posts', 'people', 'groups', 'events', 'channels', 'hashtags', 'locations'];

// Whether an answer to "the first one" of a list has one: a list with a
// total says so, a plain list by its length.
const hasAny = (response) => {
  const body = response && response.data;
  if (!body) {
    return false;
  }
  if (body.pagination && typeof body.pagination.total === 'number' && body.pagination.total > 0) {
    return true;
  }
  const list = Array.isArray(body) ? body : body.data;
  return Array.isArray(list) && list.length > 0;
};

// The tabs that have something in them: no empty page is shown to somebody
// deciding whether to join (the user, 2026-11-29).
const visible = (found = {}) => {
  return TABS.filter((tab) => { return tab === 'people' || Boolean(found[tab]); });
};

// The tab asked for, when it is shown; otherwise the first.
const chosen = (tabs, asked) => {
  return tabs.includes(asked) ? asked : tabs[0];
};

export default {
  TABS,
  hasAny,
  visible,
  chosen,
};
