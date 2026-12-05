export default {
  cTitle: 'Sign-up requests',
  mTitle: 'Sign-up requests',
  empty: 'Nobody is waiting.',
  restricted: {
    cTitle: 'Signup requests are restricted',
    cDescription: 'Administrators only.',
  },
  usernameTakenHint: 'This username has since been taken, so the request cannot be approved.',
  invited: 'Invited',
  fields: {
    note: 'Note',
  },
  actions: {
    approve: 'Approve',
    reject: 'Reject',
  },
  form: {
    noteHint: 'Optional. Kept for your records, not shown to them.',
  },
  confirmApprove: {
    cTitle: 'Approve this request?',
    cTitle_other: 'Approve {{ count }} requests?',
    cDescription: 'Creates an account for {{ username }} and emails {{ email }}.',
    cDescription_other: 'Creates {{ count }} accounts and emails each of them.',
  },
  confirmReject: {
    cTitle: 'Reject this request?',
    cTitle_other: 'Reject {{ count }} requests?',
    cDescription: 'Refuses {{ username }} and emails them.',
    cDescription_other: 'Refuses {{ count }} requests and emails each of them.',
  },
  alerts: {
    approved: '{{ count }} request approved',
    approved_other: '{{ count }} requests approved',
    rejected: '{{ count }} request rejected',
    rejected_other: '{{ count }} requests rejected',
    refused: '{{ count }} could not be answered: it changed while it waited.',
    refused_other: '{{ count }} could not be answered: they changed while they waited.',
  },
  // The queue when many come at once (roadmap row 190).
  waiting: '{{ count }} waiting',
  waiting_other: '{{ count }} waiting',
  selected: '{{ count }} selected',
  selected_other: '{{ count }} selected',
  selectAll: 'Select all',
  filter: {
    network: 'From {{ value }}',
    domain: 'At {{ value }}',
  },
  fromNetwork: '{{ network }} · {{ count }} that day',
  fromNetwork_other: '{{ network }} · {{ count }} that day',
  queuedBecause: {
    cap: 'Sent here once the day’s accounts were made.',
    away: 'Sent here while no administrator had been about for a week.',
    domain: 'Sent here by a rule for its email domain.',
    address: 'Sent here by a rule for its address.',
  },
  errors: {
    browse: 'The requests could not be loaded.',
    approve: 'The request could not be approved.',
    reject: 'The request could not be rejected.',
    // Says what to do instead, because retrying cannot work.
    usernameTaken: 'That username was taken while the request waited. Reject it and ask for another.',
    alreadyDecided: 'Another administrator has already answered this request.',
    notVerified: 'They have not confirmed their email address yet.',
  },
};
