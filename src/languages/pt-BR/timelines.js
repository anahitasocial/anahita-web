export default {
  count_one: '{{count}} publicação',
  count_other: '{{count}} publicações',
  cTitle: 'Linhas do tempo',
  mTitle: 'Linhas do tempo',
  // What followers asked to put in it, for whoever may change it
  // (decision 60).
  waiting: {
    button_one: '{{count}} aguardando',
    button_other: '{{count}} aguardando',
    title: 'Aguardando aprovação',
    from: 'De {{name}}',
    decline: 'Recusar',
    approve: 'Aprovar',
    approved: 'Aprovada, e na linha do tempo',
    declined: 'Recusada',
    failed: 'Não deu certo. Tente de novo.',
  },
  add: {
    menu: 'Adicionar à linha do tempo',
    title: 'Adicionar à linha do tempo',
    whose: 'Linhas do tempo de quem',
    new: 'Nova linha do tempo',
    button: 'Adicionar linha do tempo',
    // Under the title of the Add dialog: what it is.
    intro: 'Uma linha do tempo é um conjunto de publicações suas e de outros, dispostas ao longo das datas.',
    // Above its buttons: a new one is a draft (decision 49).
    draft: 'A linha do tempo fica como rascunho e só você a vê até publicá-la.',
    make: 'Criar',
    description: 'Descrição',
    newPlaceholder: 'Título',
    newLabel: 'Título da nova linha do tempo',
    search: 'Buscar nas suas linhas do tempo',
    none: 'Nenhuma linha do tempo com esse nome',
    failed: 'Não deu certo. Tente de novo.',
    full: 'Essa linha do tempo já tem 100 publicações',
    tooMany: 'Você adicionou muito em uma hora. Tente mais tarde.',
    suggested: 'Sugerida',
    // A post asked for, on a profile where the viewer only asks
    // (decision 60).
    waiting: 'Aguardando aprovação',
    asks: 'Cada publicação que você adicionar aguarda aprovação.',
    waitingFull: 'Essa linha do tempo já tem 100 publicações aguardando',
  },
  // A post in it, from the ⋮ on its card: Edit, its date and caption in
  // one dialog (decision 58), and Reset, back to the post's own date, with
  // no caption.
  item: {
    date: 'Data',
    precision: 'Precisão',
    precisions: {
      year: 'Ano',
      month: 'Mês',
      day: 'Dia',
      minute: 'Dia e hora',
    },
    invalid: 'Não é uma data',
    // What a visitor reads beside it, as a gallery's wall card beside a work.
    caption: 'Legenda',
    placeholder: 'Escreva uma legenda',
    help: 'O que um visitante lê ao lado, como na parede de uma galeria. Só nesta linha do tempo: a publicação não muda.',
    reset: 'Redefinir',
    resetTitle: 'Redefinir?',
    resetMessage: 'Volta à data em que foi publicada, sem legenda. A publicação não muda.',
    saved: 'Salvo',
    wasReset: 'Redefinido',
    failed: 'Não deu certo. Tente de novo.',
  },
  pin: {
    pin: 'Fixar em Linhas do tempo',
    unpin: 'Desafixar de Linhas do tempo',
    pinned: 'Fixada. Agora aparece primeiro em Linhas do tempo.',
    unpinned: 'Desafixada.',
    tooMany: 'Já há seis fixadas. Desafixe uma primeiro.',
    failed: 'Não deu certo. Tente de novo.',
  },
  remove: {
    menu: 'Remover',
    removed: 'Removida da linha do tempo',
    failed: 'Não deu certo. Tente de novo.',
    title: 'Remover da linha do tempo?',
    message: 'A publicação não é excluída. Ela continua onde foi publicada.',
    confirm: 'Remover',
  },
  draft: {
    chip: 'Rascunho',
    explain: 'Só você a vê até publicá-la.',
    publish: 'Publicar',
    published: 'Publicada',
    failed: 'Não deu certo. Tente de novo.',
  },
  // An auto-generated timeline (roadmap row 203), from Add timeline.
  generate: {
    label: 'Gerar automaticamente',
    help: 'A partir de hashtags e localizações',
    start: 'Início',
    end: 'Fim',
    narrow: 'Adicione uma hashtag ou uma localização.',
    times: 'Escolha um início e um fim posterior. O início não pode estar no futuro.',
    counting: 'Contando publicações…',
    count_one: '{{count}} publicação será reunida.',
    count_other: '{{count}} publicações serão reunidas.',
    count_zero: 'Nenhuma publicação corresponde ainda.',
    tooMany: 'Mais de 100 publicações. Restrinja as hashtags, as localizações ou as datas.',
    make: 'Gerar',
  },
  items: {
    empty: 'Ainda não há publicações nela',
  },
  // Its order, on its page, turned over by whoever may change it.
  order: {
    label: 'Ordem',
    oldest: 'Mais antigas primeiro',
    newest: 'Mais recentes primeiro',
    toNewest: 'Mostrar as mais recentes primeiro',
    toOldest: 'Mostrar as mais antigas primeiro',
    failed: 'Não deu certo. Tente de novo.',
  },
  views: {
    beside: 'Lado a lado',
    line: 'Linha do tempo',
  },
};
