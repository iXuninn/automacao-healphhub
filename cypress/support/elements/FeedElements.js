// Feed da área logada (allpages.html + cards montados em assets/js/feed.js)
export const FeedElements = {
  // Criar publicação
  campoPublicacao: "#postTextarea",
  botaoPublicar: '[data-cy="publish-post"]',
  campoMidia: "#composerGalleryInput",
  previaAnexos: "#composerAttachmentPreview",
  botaoRemoverMidia: '[data-cy="remove-composer-gallery-item"]',
  seletorVisibilidade: "#composerVisibilitySelect",
  imagemPublicacao: 'img[alt="Anexo"]',
  modoParaVoce: '[data-cy="feed-mode-for-you-btn"]',
  modoSeguindo: '[data-cy="feed-mode-following-btn"]',
  listaFeed: "#feedPostsList",
  voltarAoFeed: '[data-cy="load-feed-posts"]',

  // Card de uma publicação
  publicacao: (id) => `article[data-post-id="${id}"]`,
  textoPublicacao: "[data-post-content]",

  // Menu "..." da publicação
  botaoOpcoes: '[data-cy="toggle-post-options-menu"]',
  opcaoEditar: '[data-cy="start-edit-post"]',
  opcaoExcluir: '[data-cy="handle-delete-post"]',
  opcaoComentarios: '[data-cy="toggle-comments-disabled"]',

  // Edição
  campoEdicao: "[data-post-edit-textarea]",
  botaoSalvarEdicao: '[data-cy="save-edited-post"]',
  botaoCancelarEdicao: '[data-cy="cancel-edit-post"]',

  // Reações
  botaoCurtir: '[data-cy="handle-reaction-button-click"]',
  seletorReacoes: ".reaction-picker",
  opcaoReacao: '[data-cy="select-reaction"]',
  emojiReacao: ".reaction-emoji",
  rotuloReacao: ".reaction-label",
  contadorReacoes: ".reaction-count",

  // Compartilhar
  botaoCompartilhar: '[data-cy="toggle-share-menu"]',
  menuCompartilhar: ".share-dropdown",

  // Comentários
  botaoComentar: '[data-cy="toggle-comments-panel"]',
  contadorComentarios: "[data-comment-count-label]",
  painelComentarios: (id) => `#comments-panel-${id}`,
  campoComentario: "[data-comment-input]",
  botaoEnviarComentario: '[data-cy="submit-post-comment"]',
  comentario: "[data-comment-id]",
  botaoExcluirComentario: '[data-cy="handle-delete-comment"]',
  botaoResponderComentario: '[data-cy="reply-to-comment"]',
  listaComentarios: "[data-comments-list]",
};
