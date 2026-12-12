export default {
  cTitle: 'Fotos',
  mTitle: 'Fotos',
  // The photos card on a profile: its link to the Photos tab.
  seeAll: 'Ver todas',
  composer: {
    namePlaceholder: 'Título da foto ...',
    bodyPlaceholder: 'Escreva uma descrição ...',
  },
  editor: {
    add: 'Adicionar fotos',
    // Where a post may hold a video instead.
    addOrVideo: 'Adicionar fotos ou vídeo',
    addMore: 'Adicionar outra',
    limit: 'Até {{max}} fotos por publicação. A primeira aparece primeiro.',
    first: 'Primeira',
    leftOut_one: 'Uma publicação comporta {{max}} fotos, então 1 das que você escolheu ficou de fora.',
    leftOut_other: 'Uma publicação comporta {{max}} fotos, então {{count}} das que você escolheu ficaram de fora.',
    remove: 'Remover esta foto',
    earlier: 'Mover para antes',
    later: 'Mover para depois',
    alt: 'ALT',
    describe: 'Descrever esta foto',
    described: 'Mudar a descrição',
    describeTitle: 'Descrever esta foto',
    altLabel: 'Descrição da imagem',
    askAlt: 'Adicionar descrição',
    askAltWhy: 'Ela é lida em voz alta para quem não consegue ver a foto, e aparece quando uma foto não carrega.',
    altWhy: 'Lida em voz alta para quem não consegue ver a foto. Não é a legenda: diga o que há na imagem.',
    altHelp: 'Por exemplo: uma bananeira-anã perto de uma janela, ao lado de uma poltrona cinza.',
    undescribed_one: '1 foto ainda não tem descrição da imagem.',
    undescribed_other: '{{count}} fotos ainda não têm descrição da imagem.',
    uploading: 'Enviando',
    failed: 'Esta foto não foi enviada.',
    notFollowing: 'Você não segue mais este grupo.',
    forbidden: 'Você não pode mais publicar aqui.',
    retry: 'Tentar de novo',
    unsupported: 'Só é possível enviar fotos JPEG e PNG.',
    tooLarge: 'Esta foto é grande demais. O limite é 10 MB.',
    unreadable: 'Não foi possível ler este arquivo como foto.',
    stillUploading: 'As fotos ainda estão sendo enviadas. Tente de novo daqui a pouco.',
  },
  // On a photo that has a description, for somebody who can see it.
  alt: {
    show: 'Ler a descrição desta foto',
    title: 'Descrição da imagem',
  },
  // In place of the pictures of a post from another server that are no
  // longer stored here.
  removed: {
    kept: 'Esta publicação tem uma imagem que não é mais guardada aqui.',
    kept_other: 'Esta publicação tem {{count}} imagens que não são mais guardadas aqui.',
    show: 'Mostrar a imagem',
    show_other: 'Mostrar as imagens',
    gone: 'A imagem desta publicação não está mais disponível em {{domain}}.',
    gone_other: 'As {{count}} imagens desta publicação não estão mais disponíveis em {{domain}}.',
    failed: 'Não foi possível buscá-las agora. Tente de novo daqui a pouco.',
  },
  // How a post of several photos is shown on its own page.
  views: {
    carousel: 'Carrossel',
    masonry: 'Mosaico',
    grid: 'Grade',
  },
  // Its photos alone, one at a time, over the whole screen.
  slideshow: {
    open: 'Apresentação',
    play: 'Reproduzir',
    pause: 'Pausar',
  },
  slides: {
    position: '{{index}} de {{total}}',
    next: 'Próxima foto',
    previous: 'Foto anterior',
    // A slide on a profile whose post holds more photos.
    album: 'Várias fotos',
  },
  // How a photo was taken (roadmap row 192): the setting that shares it,
  // and the line and dialog under a photo on its own page.
  camera: {
    title: 'Dados da câmera',
    label: 'Mostrar os dados da câmera',
    help: 'A câmera, a lente e os ajustes com que suas fotos foram tiradas, e quando, embaixo de cada foto. Nunca onde foram tiradas.',
    kept: 'Outros servidores os recebem com cada publicação que você fizer ou editar enquanto isto estiver ligado, e guardam o que receberam.',
    saved: 'A configuração foi salva.',
    notSaved: 'Não foi possível salvar a configuração.',
    lens: 'Lente',
    focalLength: 'Distância focal',
    focalLength35: 'Equivalente em 35 mm',
    aperture: 'Abertura',
    shutter: 'Velocidade do obturador',
    iso: 'ISO',
    flash: 'Flash',
    fired: 'Disparou',
    notFired: 'Não disparou',
    taken: 'Tirada',
    postedOn: 'Publicada em {{ date }}',
    takenOn: 'Tirada em {{ date }}',
  },
  settings: {
    photo: {
      add: 'Quem pode publicar fotos neste perfil?',
      addcomment: 'Quem pode responder a fotos?',
    },
    set: {
      add: 'Quem pode criar álbuns neste perfil?',
      addcomment: 'Quem pode responder a álbuns?',
    },
  },
};
