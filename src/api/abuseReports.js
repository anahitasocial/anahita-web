import axios from 'axios';

// Abuse reports: reporting something, and the cases administrators decide.
// See anahita-services docs/abuse-reports.md.

// The reasons that can be given for reporting a node of this type, in the
// given language. With no type, every reason: the administrators' filter.
const reasons = (type, lang) => {
  return axios.get('/abuse-reports/reasons', {
    params: { type, lang },
  });
};

// Report a node. 201 reported, 200 the viewer's earlier report was
// updated, 400 the reason or the rule does not fit or needs an explanation, 404 no
// such node the viewer can see, 429 too many reports.
// With reasonKey 'rule', the rule broken by its title, and whose rule it is:
// 0 for the site's, or the group's or event's id. With forward, a post or
// a profile from another server is reported to that server as well
// (roadmap row 177); the answer's forwardedTo says where it went. With
// messages, `{ chatId, ids }`, a person is reported for messages they
// wrote, which go in the report with the few before them (row 123).
const add = ({
  targetId,
  reasonKey,
  details = '',
  rule = '',
  ruleProfileId = 0,
  forward = false,
  messages = null,
}) => {
  return axios.post('/abuse-reports', {
    targetId,
    reasonKey,
    details,
    rule,
    ruleProfileId,
    forward,
    ...(messages ? { messages } : {}),
  });
};

// --- administrators ---

// `reason` is optional: with it, only the cases in which somebody gave
// that reason.
const browseCases = (params = {}) => {
  const {
    status = 'open',
    reason = '',
    limit = 20,
    offset = 0,
    lang,
  } = params;

  return axios.get('/abuse-reports/cases', {
    params: {
      status,
      // Left out altogether when there is no filter.
      reason: reason || undefined,
      limit,
      start: offset,
      lang,
    },
  });
};

// { open: n }, for the number on the Administration menu.
const summary = () => {
  return axios.get('/abuse-reports/cases/summary');
};

const readCase = (id, lang) => {
  return axios.get(`/abuse-reports/cases/${id}`, { params: { lang } });
};

// Records a decision. It does not carry one out: delete or disable the
// thing through its own service first, then say here what was done.
const resolve = (id, decision) => {
  const { status, action = '', note = '' } = decision;
  return axios.post(`/abuse-reports/cases/${id}/resolve`, {
    status,
    action,
    note,
  });
};

const reopen = (id) => {
  return axios.post(`/abuse-reports/cases/${id}/reopen`);
};

// A group's or an event's own reports, for its administrators: the reports
// against its rules, with nobody's name (roadmap row 102, part 6b).
const browseProfileCases = (profileId, { limit = 20, offset = 0 } = {}) => {
  return axios.get(`/abuse-reports/profiles/${profileId}/cases`, {
    params: { limit, start: offset },
  });
};

// --- appeals (roadmap row 158 of anahita-services) ---

// The decisions of the server's administrators about the viewer, newest
// first; with profileId, about a group, an event or a channel they are an
// admin of (403 when they are not). Each says whether it can be appealed
// now, until when, and its appeal.
const browseDecisions = ({ profileId = 0, limit = 20, offset = 0 } = {}) => {
  return axios.get('/abuse-reports/decisions', {
    params: { profile_id: profileId || undefined, limit, start: offset },
  });
};

// Appeal a decision, once, in a few words. 201 the appeal; 400
// appeal_closed when the time is over; 404 not the viewer's to appeal; 409
// appealed_already.
const appeal = (logId, text) => {
  return axios.post('/abuse-reports/appeals', { logId, text });
};

// For administrators: the appeals of a status, `open`, `accepted` or
// `rejected`, newest first, each with its decision, who made it, who
// appealed, and whether the viewer may answer it.
const browseAppeals = ({ status = 'open', limit = 20, offset = 0 } = {}) => {
  return axios.get('/abuse-reports/appeals', {
    params: { status, limit, start: offset },
  });
};

// Accept undoes the decision, then records the answer; reject leaves it.
// Either way the person is told, with the note. 409 answered_already; 409
// gone (accept) when what it was about is no longer there, the appeal left
// open; 403 own_decision or own_appeal.
const acceptAppeal = (id, note = '') => {
  return axios.post(`/abuse-reports/appeals/${id}/accept`, { note });
};

const rejectAppeal = (id, note = '') => {
  return axios.post(`/abuse-reports/appeals/${id}/reject`, { note });
};

export default {
  browseAppeals,
  acceptAppeal,
  rejectAppeal,
  browseDecisions,
  appeal,
  browseProfileCases,
  reasons,
  add,
  browseCases,
  summary,
  readCase,
  resolve,
  reopen,
};
