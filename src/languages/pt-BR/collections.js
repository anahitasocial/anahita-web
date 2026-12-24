export default {
  // How many posts it holds that the viewer may see, beside its date.
  count_one: '{{count}} publicação',
  count_other: '{{count}} publicações',
  cTitle: 'Coleções',
  mTitle: 'Coleções',
  // Add to collection, in a post's menu.
  // What followers asked to put in it, for whoever may change it
  // (decision 60).
  waiting: {
    button_one: '{{count}} aguardando',
    button_other: '{{count}} aguardando',
    title: 'Aguardando aprovação',
    from: 'De {{name}}',
    decline: 'Recusar',
    approve: 'Aprovar',
    approved: 'Aprovada, e na coleção',
    declined: 'Recusada',
    failed: 'Não deu certo. Tente de novo.',
  },
  add: {
    menu: 'Adicionar à coleção',
    title: 'Adicionar à coleção',
    // The profile whose collections the list is, where the post is on another.
    whose: 'Coleções de quem',
    new: 'Nova coleção',
    button: 'Adicionar coleção',
    // Under the title of the Add dialog: what it is.
    intro: 'Uma coleção é um conjunto de publicações suas e de outros, na ordem que você escolher.',
    // Above its buttons: a new one is a draft (decision 49).
    draft: 'A coleção fica como rascunho e só você a vê até publicá-la.',
    make: 'Criar',
    description: 'Descrição',
    newPlaceholder: 'Título',
    newLabel: 'Título da nova coleção',
    search: 'Buscar nas suas coleções',
    none: 'Nenhuma coleção com esse nome',
    failed: 'Não deu certo. Tente de novo.',
    full: 'Essa coleção já tem 100 publicações',
    tooMany: 'Você adicionou muito em uma hora. Tente mais tarde.',
    // Marked on those likely to suit the post (decision 52).
    suggested: 'Sugerida',
    // A post asked for, on a profile where the viewer only asks
    // (decision 60).
    waiting: 'Aguardando aprovação',
    asks: 'Cada publicação que você adicionar aguarda aprovação.',
    waitingFull: 'Essa coleção já tem 100 publicações aguardando',
  },
  // Arrange, in a collection's menu: its posts dragged into order.
  arrange: {
    menu: 'Organizar',
    title: 'Organizar',
    explain: 'Arraste uma publicação pela alça até o lugar dela. Nada muda até você salvar.',
    handle: 'Mover {{name}}',
    instructions: 'Para pegar uma publicação, pressione Espaço ou Enter. Mova com as setas e pressione Espaço ou Enter de novo para soltar, ou Esc para cancelar.',
    picked: '{{name}} pega.',
    over: '{{name}} agora está no lugar {{place}}.',
    dropped: '{{name}} solta no lugar {{place}}.',
    cancelled: '{{name}} voltou ao lugar.',
    saved: 'Ordem salva',
    changed: 'As publicações mudaram nesse meio-tempo. Feche e tente de novo.',
    failed: 'Não deu certo. Tente de novo.',
  },
  // Pinning a collection first in its profile's Collections tab, apart
  // from the profile's one pinned post.
  pin: {
    pin: 'Fixar em Coleções',
    unpin: 'Desafixar de Coleções',
    pinned: 'Fixada. Agora aparece primeiro em Coleções.',
    unpinned: 'Desafixada.',
    tooMany: 'Já há seis fixadas. Desafixe uma primeiro.',
    failed: 'Não deu certo. Tente de novo.',
  },
  // Remove from collection, in a post's menu on its page.
  remove: {
    menu: 'Remover',
    removed: 'Removida da coleção',
    failed: 'Não deu certo. Tente de novo.',
    // Asked first: the post is not deleted.
    title: 'Remover da coleção?',
    message: 'A publicação não é excluída. Ela continua onde foi publicada.',
    confirm: 'Remover',
  },
  // A draft collection's page: the chip beside its time, what a draft
  // is, and Publish (decision 50).
  draft: {
    chip: 'Rascunho',
    explain: 'Só você a vê até publicá-la.',
    publish: 'Publicar',
    published: 'Publicada',
    failed: 'Não deu certo. Tente de novo.',
  },
  // The Narrow card above a collection's posts (roadmap row 204).
  narrow: {
    title: 'Refinar',
    clear: 'Limpar',
    more: 'Mais',
    // Under the dialog's title: where the tags come from.
    about: 'Os locais, hashtags e pessoas citadas nas publicações desta coleção.',
    stay_one: '{{shown}} de {{count}} publicação',
    stay_other: '{{shown}} de {{count}} publicações',
    none: 'Nenhuma publicação tem todos',
    locations: 'Locais',
    hashtags: 'Hashtags',
    mentions: 'Menções',
  },
  items: {
    empty: 'Ainda não há publicações nela',
  },
  // The two ways its page is laid out, at the foot of its card: its
  // details and replies beside its posts, or its posts alone.
  // A collection's two tabs on a mobile: its posts, and what is said
  // about it.
  tabs: {
    label: 'Publicações e respostas',
    posts: 'Publicações',
    replies: 'Respostas',
  },
  views: {
    beside: 'Lado a lado',
    masonry: 'Mosaico',
  },
  // A collection's audio and video, played in turn (roadmap row 245).
  playlist: {
    play: 'Reproduzir tudo',
    label: 'Lista de reprodução',
    upNext: 'A seguir',
    last: 'Último da lista',
    shuffle: 'Aleatório',
    showList: 'Mostrar a lista',
    hideList: 'Ocultar a lista',
    stop: 'Parar de reproduzir',
    // Which is playing, of how many: "12 / 50".
    position: '{{index}} / {{total}}',
  },
};
