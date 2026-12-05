export default {
  cTitle: 'Pedidos de cadastro',
  mTitle: 'Pedidos de cadastro',
  empty: 'Ninguém está esperando.',
  restricted: {
    cTitle: 'Os pedidos de cadastro são restritos',
    cDescription: 'Só para a administração.',
  },
  usernameTakenHint: 'Este nome de usuário foi ocupado desde então, por isso o pedido não pode ser aprovado.',
  invited: 'Com convite',
  fields: {
    note: 'Nota',
  },
  actions: {
    approve: 'Aprovar',
    reject: 'Recusar',
  },
  form: {
    noteHint: 'Opcional. Fica nos seus registros e não é mostrada à pessoa.',
  },
  confirmApprove: {
    cTitle: 'Aprovar este pedido?',
    cTitle_other: 'Aprovar {{ count }} pedidos?',
    cDescription: 'Cria uma conta para {{ username }} e envia um e-mail para {{ email }}.',
    cDescription_other: 'Cria {{ count }} contas e envia um e-mail para cada pessoa.',
  },
  confirmReject: {
    cTitle: 'Recusar este pedido?',
    cTitle_other: 'Recusar {{ count }} pedidos?',
    cDescription: 'Recusa {{ username }} e envia um e-mail avisando a pessoa.',
    cDescription_other: 'Recusa {{ count }} pedidos e envia um e-mail para cada pessoa.',
  },
  alerts: {
    approved: '{{ count }} pedido aprovado',
    approved_other: '{{ count }} pedidos aprovados',
    rejected: '{{ count }} pedido recusado',
    rejected_other: '{{ count }} pedidos recusados',
    refused: '{{ count }} não pôde ser respondido: mudou enquanto esperava.',
    refused_other: '{{ count }} não puderam ser respondidos: mudaram enquanto esperavam.',
  },
  // The queue when many come at once (roadmap row 190).
  waiting: '{{ count }} esperando',
  waiting_other: '{{ count }} esperando',
  selected: '{{ count }} selecionado',
  selected_other: '{{ count }} selecionados',
  selectAll: 'Selecionar todos',
  filter: {
    network: 'De {{ value }}',
    domain: 'Em {{ value }}',
  },
  fromNetwork: '{{ network }} · {{ count }} naquele dia',
  fromNetwork_other: '{{ network }} · {{ count }} naquele dia',
  queuedBecause: {
    cap: 'Enviado aqui depois que as contas do dia foram criadas.',
    away: 'Enviado aqui porque ninguém da administração apareceu por uma semana.',
    domain: 'Enviado aqui por uma regra para o domínio do e-mail.',
    address: 'Enviado aqui por uma regra para o endereço.',
  },
  errors: {
    browse: 'Não foi possível carregar os pedidos.',
    approve: 'Não foi possível aprovar o pedido.',
    reject: 'Não foi possível recusar o pedido.',
    // Says what to do instead, because retrying cannot work.
    usernameTaken: 'Esse nome de usuário foi ocupado enquanto o pedido esperava. Recuse o pedido e peça outro nome.',
    alreadyDecided: 'Outra pessoa da administração já respondeu a este pedido.',
    notVerified: 'A pessoa ainda não confirmou o endereço de e-mail.',
  },
};
