// Who may sign up (roadmap row 190): the administrators' rules, email
// domains and addresses, each refused or sent to approval.
export default {
  mTitle: 'Sign-up rules',
  search: 'Search by name or note',
  noneFound: 'No rule matches that.',
  remove: 'Stop the rule for {{ value }}',
  cancel: 'Cancel',
  add: 'Add rule',
  until: 'until {{ date }}',
  actions: {
    refuse: 'Refused',
    approval: 'Sent to approval',
  },
  action: {
    label: 'What happens',
    help: {
      refuse: 'Sign-ups are refused, with nothing said of why.',
      approval: 'Sign-ups become requests an administrator answers, even while the server is open.',
    },
  },
  days: {
    label: 'For how long',
    d0: 'For good',
    d1: 'One day',
    d7: 'One week',
    d30: 'One month',
    d180: 'Six months',
    d365: 'One year',
    d1095: 'Three years',
  },
  note: {
    label: 'Note',
    help: 'For the other administrators. Nobody else sees it.',
  },
  domains: {
    tab: 'Email domains',
    cTitle: 'Email domains',
    cDescription: 'Sign-up rules by email.',
    about: [
      'Sign-ups with an address at these domains, or whose mail goes to their mail servers.',
      'A domain covers every name under it.',
      'Throwaway email services, and domains that cannot receive mail, are refused besides.',
    ],
    none: 'No email domain has a rule.',
    count: '{{ count }} domain',
    count_other: '{{ count }} domains',
    open: 'Add a domain',
    field: {
      label: 'Email domain',
      help: 'Such as example.com. An email address will do: the domain is taken from it.',
    },
    added: 'The rule for {{ value }} is saved.',
    removed: 'The rule for {{ value }} is stopped.',
  },
  addresses: {
    tab: 'Addresses',
    cTitle: 'Addresses',
    cDescription: 'Sign-up rules by address.',
    about: [
      'Sign-ups from these addresses and ranges.',
      'Many people may share one, as a campus or a mobile network does: a rule for a few days is often enough.',
    ],
    none: 'No address has a rule.',
    count: '{{ count }} rule',
    count_other: '{{ count }} rules',
    open: 'Add an address',
    field: {
      label: 'Address or range',
      help: 'Such as 203.0.113.7, or 203.0.113.0/24 for a range.',
    },
    added: 'The rule for {{ value }} is saved.',
    removed: 'The rule for {{ value }} is stopped.',
  },
  errors: {
    load: 'The rules could not be read. Please try again.',
    domain_unreadable: 'That is not an email domain.',
    address_unreadable: 'That is not an address or a range.',
    range_too_wide: 'That range is too wide: /8 at the widest, /16 for IPv6.',
    generic: 'That did not work. Please try again.',
  },
};
