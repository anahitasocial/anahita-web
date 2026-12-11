export default {
  cTitle: 'Buscar',
  mTitle: 'Buscar',
  sort: 'Ordenar por',
  // What is searched among, in the search's options.
  show: 'Mostrar',
  // How many a search finds, in its bar.
  found_one: '{{ shown }} resultado',
  found_other: '{{ shown }} resultados',
  sortOptions: {
    relevant: 'Mais relevantes',
    recent: 'Mais recentes',
  },
  filterNodeTypes: {
    all: 'Tudo',
    posts: 'Publicações',
    media: 'Mídia',
    actors: 'Perfis',
    feeds: 'Feeds',
  },
  failed: 'A busca não funcionou agora.',
  retry: 'Tentar de novo',
  boxPlaceholder: 'Buscar...',
  recent: {
    title: 'Buscas recentes',
    forget: 'Esquecer “{{ term }}”',
    clear: 'Limpar',
  },
  distance: {
    unavailable: 'Este navegador não consegue dizer onde você está, então esta busca não é limitada por distância.',
    refused: 'Seu navegador não compartilhou onde você está, então esta busca não é limitada por distância. Permita que este site saiba sua localização para buscar por perto.',
  },
  distanceLabel: 'Distância',
  anywhere: 'Qualquer lugar',
  within: 'Até {{ radius }} km',
  km: '{{ radius }} km',
  // The dialog the bar's one button opens: order, choices and distance
  // (roadmap row 164). `open` is what the button says to a screen reader.
  options: {
    title: 'Opções de busca',
    open: 'Opções de busca: {{summary}}',
    more: 'Mais opções',
    cancel: 'Cancelar',
    done: 'Concluir',
  },
  choices: {
    followedFirst: 'Perfis que eu sigo primeiro',
    followedFirstHelp: 'As pessoas, os grupos e os eventos que você segue, e o que é publicado neles, antes de todo o resto',
    recentFirst: 'Resultados mais novos primeiro',
    recentFirstHelp: 'Entre os resultados que combinam igualmente bem, os mais novos primeiro',
  },
  weights: {
    // What the (i) beside the title opens: how Most relevant orders.
    howItWorks: [
      'Os resultados que mais combinam com suas palavras vêm primeiro: um identificador ou um nome exato, depois nomes que começam com elas, depois hashtags, depois palavras nas publicações. Por mais popular que uma publicação seja, uma combinação melhor vem antes dela.',
      'Entre os resultados que combinam igualmente bem, vêm primeiro os que as pessoas acharam úteis: cada curtida, salvamento, resposta, seguidor e citação conta. Muitos deles ajudam, mas uma única publicação muito popular não enterra todo o resto.',
      'Nada é empurrado para baixo só por ser antigo. O interesse recente conta um pouco mais, e vai sumindo ao longo de cerca de um ano por padrão, então um guia salvo este mês fica tão alto quanto as notícias desta semana. As citações não perdem força.',
      'Quem e o que você segue, e o que é publicado neles, ganham um impulso.',
      'Seus controles multiplicam os pesos deste servidor para você: Desligado ignora um sinal, Muito mais o dobra. Eles mudam só o que você vê.',
    ],
    open: 'Ajustar o algoritmo de classificação',
    openHelp: 'Quanto cada sinal de que algo foi útil conta para você',
    title: 'Ajustar “Mais relevantes”',
    help: 'Os resultados que combinam com suas palavras vêm primeiro. Entre eles, estes decidem quais vêm antes dos outros. Eles mudam só o que você vê.',
    names: {
      like: 'Curtidas',
      save: 'Salvamentos',
      reply: 'Respostas',
      follow: 'Seguidores',
      cite: 'Citações',
      following: 'Quem ou o que eu sigo',
    },
    steps: {
      off: 'Desligado',
      less: 'Menos',
      asIs: 'Como está',
      more: 'Mais',
      muchMore: 'Muito mais',
    },
    cancel: 'Cancelar',
    reset: 'Redefinir',
    save: 'Salvar',
    saved: 'Busca ajustada.',
    notSaved: 'Não foi possível ajustar a busca. Tente de novo.',
  },
  nothingFound: 'Nada combina com “{{ term }}”.',
  foundUnder_one: '{{ count }} em {{ tab }}',
  foundUnder_other: '{{ count }} em {{ tab }}',
};
