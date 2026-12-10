export const ItensSalvosElements = {
  // O mesmo botão aparece no card da publicação no feed e na tela de itens salvos
  botaoSalvar: (tipo, id) => `[data-cy="toggle-saved-item"][data-saved-key="${tipo}:${id}"]`,
  tela: "#view-itens-salvos",
  lista: "#savedItemsList",
  publicacaoNaLista: (id) => `#savedItemsList article[data-post-id="${id}"]`,
  abas: {
    Todos: '[data-cy="saved-items-tab-all"]',
    Publicações: '[data-cy="saved-items-tab-posts"]',
    Eventos: '[data-cy="saved-items-tab-events"]',
  },
};
