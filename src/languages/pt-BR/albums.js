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
  },
  items: {
    // A photo with no description and no title, as it is called in the list.
    photo: 'Foto',
    empty: 'Ainda não há fotos nele',
    // A post of several photos shows its first, marked with how many.
    more: '{{count}} fotos nesta publicação',
  },
  // The light box's slide show, over the whole album.
  slideshow: {
    play: 'Iniciar apresentação',
    pause: 'Pausar apresentação',
  },
};
