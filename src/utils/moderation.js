// Why an administrator does something to what is not theirs (roadmap row
// 158): a few words and the rule it breaks, kept in the moderation log and
// told to whoever it is about. The services take them as `reason` and
// `rule` (anahita-libs entities.Moderation).
export const REASON_MAX = 1000;

export const EMPTY = { reason: '', rule: '' };

// What a request carries: only what was said, so nothing is sent when
// nothing was.
export const toRequest = (why) => {
  const body = {};
  if (!why) {
    return body;
  }
  const reason = (why.reason || '').trim();
  const rule = (why.rule || '').trim();
  if (reason) {
    body.reason = reason;
  }
  if (rule) {
    body.rule = rule;
  }
  return body;
};

export default {
  REASON_MAX,
  EMPTY,
  toRequest,
};
