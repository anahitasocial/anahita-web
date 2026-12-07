// An album (roadmap row 66): photos gathered and put in order, shown as
// an image list, with the same words as a collection's where they are the
// same.
export default {
  // How many photos it holds that the viewer may see, beside its date.
  count_one: '{{count}} foto',
  count_other: '{{count}} fotos',
  cTitle: 'Álbuns',
  mTitle: 'Álbuns',
  // Add to album, in a photo's menu.
  add: {
    menu: 'Adicionar ao álbum',
    title: 'Adicionar ao álbum',
    // The profile whose albums the list is, where the post is on another.
    whose: 'Álbuns de quem',
    new: 'Novo álbum',
    newPlaceholder: 'Título',
    newLabel: 'Título do novo álbum',
    search: 'Buscar nos seus álbuns',
    none: 'Nenhum álbum com esse nome',
    failed: 'Não deu certo. Tente de novo.',
    full: 'Esse álbum já tem 100 fotos',
    tooMany: 'Você adicionou muito em uma hora. Tente mais tarde.',
  },
  // Arrange, in an album's menu: its photos dragged into order.
  arrange: {
    menu: 'Organizar',
    title: 'Organizar',
    explain: 'Arraste uma foto pela alça até o lugar dela. Nada muda até você salvar.',
    handle: 'Mover {{name}}',
    instructions: 'Para pegar uma foto, pressione Espaço ou Enter. Mova com as setas e pressione Espaço ou Enter de novo para soltar, ou Esc para cancelar.',
    picked: '{{name}} pega.',
    over: '{{name}} agora está no lugar {{place}}.',
    dropped: '{{name}} solta no lugar {{place}}.',
    cancelled: '{{name}} voltou ao lugar.',
    saved: 'Ordem salva',
    changed: 'As fotos mudaram nesse meio-tempo. Feche e tente de novo.',
    failed: 'Não deu certo. Tente de novo.',
  },
  // Pinning an album first in its profile's Albums tab.
  pin: {
    pin: 'Fixar em Álbuns',
    unpin: 'Desafixar de Álbuns',
    pinned: 'Fixado. Agora aparece primeiro em Álbuns.',
    unpinned: 'Desafixada.',
    tooMany: 'Já há seis fixadas. Desafixe uma primeiro.',
    failed: 'Não deu certo. Tente de novo.',
  },
  // Remove from album, in a post's menu on its page.
  remove: {
    menu: 'Remover do álbum',
    removed: 'Removida do álbum',
    failed: 'Não deu certo. Tente de novo.',
    // Asked first: how many photos go, and that they are not deleted.
    title: 'Remover do álbum?',
    message_one: 'A foto não é excluída. Ela continua onde foi publicada.',
    message_other: 'As {{count}} fotos desta publicação saem junto. Elas não são excluídas e continuam onde foram publicadas.',
    confirm: 'Remover',
  },
  // Várias fotos removidas de uma vez, pelo menu do álbum.
  removeMany: {
    menu: 'Remover fotos',
    title: 'Remover fotos',
    explain: 'Escolha as fotos que vão sair do álbum. Elas não são excluídas e continuam onde foram publicadas.',
    chosen_one: '{{count}} foto escolhida. Ela não é excluída e continua onde foi publicada.',
    chosen_other: '{{count}} fotos escolhidas. Elas não são excluídas e continuam onde foram publicadas.',
    confirm: 'Remover',
    removed_one: '{{count}} foto removida do álbum',
    removed_other: '{{count}} fotos removidas do álbum',
    failed: 'Algumas não saíram. Tente de novo.',
  },
  items: {
    // A photo with no description and no title, as it is called in the list.
    photo: 'Foto',
    empty: 'Ainda não há fotos nele',
  },
  // Photos put up into it many at once, from its page: the + in its
  // header, the bar while they go in, and what was done.
  upload: {
    add: 'Adicionar fotos',
    explain: 'Arraste-as para a ordem em que entram. Nada é adicionado até você enviar.',
    remove: 'Remover {{name}}',
    more: 'Adicionar mais fotos',
    refused_one: '{{count}} foto não pôde entrar. O quadrado dela diz por quê.',
    refused_other: '{{count}} fotos não puderam entrar. Os quadrados delas dizem por quê.',
    retry: 'Tentar de novo',
    state: {
      waiting: 'Aguardando',
      going: '{{percent}}% enviado',
      done: 'Adicionada',
      failed: 'Não entrou',
      tooLarge: 'Grande demais',
      unsupported: 'Formato não aceito',
      unreadable: 'Não dá para ler',
    },
    progress: 'Adicionando fotos: {{done}} de {{total}}',
    done_one: '{{count}} foto adicionada',
    done_other: '{{count}} fotos adicionadas',
    some_one: '{{count}} foto não foi adicionada. Tente de novo.',
    some_other: '{{count}} fotos não foram adicionadas. Tente de novo.',
    empty: 'Ainda não há fotos nele. Adicione algumas com o + acima ou solte-as aqui.',
    emptyMobile: 'Ainda não há fotos nele. Adicione algumas com o + acima.',
  },
  // The slide show: an album's pictures alone, over the whole screen.
  slideshow: {
    open: 'Apresentação',
    play: 'Reproduzir',
    pause: 'Pausar',
    next: 'Próxima foto',
    previous: 'Foto anterior',
  },
};
