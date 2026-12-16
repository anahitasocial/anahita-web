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
    // The header's red dot, and its dialog (roadmap row 220).
    record: 'Gravar linha do tempo',
    // On the header's record button, as on a camera.
    rec: 'REC',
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
  // A recorded timeline (roadmap rows 203 and 220), from Add timeline.
  generate: {
    // Record timeline's steps (roadmap row 220), under its stepper, and
    // its last step's two ways: Record, from now, or Capture, a time
    // that has passed.
    steps: {
      details: 'Detalhes',
      terms: 'Publicações',
      when: 'Quando',
    },
    capture: 'Capturar',
    recordHelp: 'Começa agora e reúne publicações à medida que chegam, pelos dias que você escolher.',
    captureHelp: 'Reúne uma vez as publicações de um período passado.',
    publishWhenDone: 'Publicar ao terminar',
    startNeeded: 'Escolha quando ela começa.',
    termsHelp: 'Publicações com qualquer uma destas hashtags ou localizações.',
    termsHelpBy: 'Publicações com qualquer uma destas hashtags ou localizações, escritas pelas pessoas escolhidas.',
    termsHelpOnlyBy: 'Todas as publicações que as pessoas escolhidas escreveram.',
    start: 'Início',
    startHelp: 'Quando começou',
    end: 'Fim',
    endHelp: 'Agora, se vazio',
    days: 'Gravar por',
    daysCount_one: '{{count}} dia',
    daysCount_other: '{{count}} dias',
    narrow: 'Adicione uma hashtag, uma localização ou uma pessoa.',
    times: 'Escolha um início que não esteja no futuro e um fim depois dele.',
    counting: 'Contando publicações…',
    count_one: '{{count}} publicação nesse período.',
    count_other: '{{count}} publicações nesse período.',
    count_zero: 'Nenhuma publicação nesse período.',
    tooMany: 'Mais de 100 publicações. Restrinja as hashtags, as localizações ou as datas.',
    make: 'Gravar',
  },
  recorder: {
    record: 'Gravar',
    change: 'Mudar o que ela reúne',
    keeps: 'O que já está nela fica, e o que você tirou não volta.',
    stop: 'Parar',
    passed: '{{time}} decorrido',
    left: 'faltam {{time}}',
    stopped_one: 'Parada. Gravar reúne por {{count}} dia.',
    stopped_other: 'Parada. Gravar reúne por {{count}} dias.',
    showLeft: 'Mostrar o tempo restante',
    showPassed: 'Mostrar o tempo decorrido',
    failed: 'Não funcionou. Tente de novo.',
    clock: {
      dh: '{{d}} d {{h}} h',
      hm: '{{h}} h {{m}} min',
      m: '{{m}} min',
    },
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
