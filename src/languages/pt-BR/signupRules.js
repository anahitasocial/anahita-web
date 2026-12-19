// Quem pode se cadastrar (linha 190): as regras dos admins, domínios de
// e-mail e endereços, cada um recusado ou enviado para aprovação.
export default {
  mTitle: 'Regras de cadastro',
  search: 'Buscar por nome ou nota',
  noneFound: 'Nenhuma regra corresponde.',
  remove: 'Parar a regra para {{ value }}',
  cancel: 'Cancelar',
  add: 'Adicionar',
  until: 'até {{ date }}',
  actions: {
    refuse: 'Recusado',
    approval: 'Para aprovação',
  },
  action: {
    label: 'O que acontece',
    help: {
      refuse: 'Os cadastros são recusados, sem dizer por quê.',
      approval: 'Os cadastros viram pedidos que um administrador responde, mesmo com o servidor aberto.',
    },
  },
  days: {
    label: 'Por quanto tempo',
    d0: 'Para sempre',
    d1: 'Um dia',
    d7: 'Uma semana',
    d30: 'Um mês',
    d180: 'Seis meses',
    d365: 'Um ano',
    d1095: 'Três anos',
  },
  note: {
    label: 'Nota',
    help: 'Para os outros administradores. Ninguém mais vê.',
  },
  domains: {
    tab: 'Domínios de e-mail',
    cTitle: 'Domínios de e-mail',
    cDescription: 'Cadastros por e-mail.',
    about: [
      'Os cadastros com um endereço nesses domínios, ou cujo e-mail vai para os servidores deles.',
      'Um domínio cobre todo nome abaixo dele.',
      'Serviços de e-mail descartável, e domínios que não recebem e-mail, são recusados também.',
    ],
    none: 'Nenhum domínio de e-mail tem regra.',
    count: '{{ count }} domínio',
    count_other: '{{ count }} domínios',
    open: 'Adicionar domínio',
    field: {
      label: 'Domínio de e-mail',
      help: 'Por exemplo example.com. Um endereço de e-mail serve: o domínio é tirado dele.',
    },
    added: 'A regra para {{ value }} está salva.',
    removed: 'A regra para {{ value }} foi parada.',
  },
  addresses: {
    tab: 'Endereços',
    cTitle: 'Endereços',
    cDescription: 'Cadastros por endereço.',
    about: [
      'Os cadastros a partir desses endereços e faixas.',
      'Muitas pessoas podem compartilhar um, como uma escola ou uma rede móvel: uma regra de poucos dias costuma bastar.',
    ],
    none: 'Nenhum endereço tem regra.',
    count: '{{ count }} regra',
    count_other: '{{ count }} regras',
    open: 'Adicionar endereço',
    field: {
      label: 'Endereço ou faixa',
      help: 'Por exemplo 203.0.113.7, ou 203.0.113.0/24 para uma faixa.',
    },
    added: 'A regra para {{ value }} está salva.',
    removed: 'A regra para {{ value }} foi parada.',
  },
  errors: {
    load: 'Não foi possível ler as regras. Tente de novo.',
    domain_unreadable: 'Isso não é um domínio de e-mail.',
    address_unreadable: 'Isso não é um endereço nem uma faixa.',
    range_too_wide: 'Essa faixa é larga demais: no máximo /8, ou /16 no IPv6.',
    generic: 'Não deu certo. Tente de novo.',
  },
};
