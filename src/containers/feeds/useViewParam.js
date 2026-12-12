import { useSearchParams } from 'react-router-dom';

// The view a page is seen in, in its address: `?view=columns` on a
// profile, `?view=timeline` on a timeline, `?view=grid` on a photo post. Who
// opens an address with one sees the page in that view first, whatever
// they chose before, and their own choice is not changed by it; who chooses
// a view has it put in the address, so that the address they copy opens
// the page as they see it (the user, 2026-12-11).
//
// `names` gives each view its word in the address: { stream: 'one-column' }.
// Only those words are read, so that one page's word means nothing on
// another. `enabled` is false for what is shown over a page, in a dialog,
// whose address is the page's.
export const VIEW_PARAM = 'view';

const useViewParam = (names, enabled = true) => {
  const [params, setParams] = useSearchParams();
  const word = enabled ? params.get(VIEW_PARAM) : null;
  const asked = Object.keys(names).find((view) => {
    return word === names[view];
  }) || null;

  return {
    asked,
    // Says the view in the address, in place of the one there, without a
    // step in the history: Back leaves the page, not the view.
    show: (view) => {
      if (!enabled) return;
      setParams((current) => {
        const next = new URLSearchParams(current);
        next.set(VIEW_PARAM, names[view]);
        return next;
      }, { replace: true });
    },
  };
};

export default useViewParam;
