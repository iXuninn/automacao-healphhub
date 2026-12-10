// Perfil de outra pessoa dentro do app (partials/view-perfil-publico.html), cartão ao passar o
// mouse (friends.js) e modal de denúncia (partials/modal-content-report.html)
export const PerfilPublicoElements = {
  tela: "#view-perfil-publico",
  nome: "#publicProfileName",
  bio: "#publicProfileBio",
  avisoRestrito: "#publicProfileRestrictedNotice",
  areaAmizade: "#publicProfileFollowArea",
  botaoMensagem: '[data-cy="public-profile-message-button"]',
  aba: (aba) => `[data-cy="switch-public-profile-tab-${aba}"]`,
  conteudoAba: (aba) => `#public-profile-tab-view-${aba}`,
  listaAmigos: "#publicProfileAllFriendsList",
  linhaAmigosEmComum: "#publicProfileMutualFriendsLine",

  // Botões de amizade (mesmo HTML no perfil e no cartão)
  botaoAdicionarAmigo: '[data-cy="send-friend-request"]',
  botaoCancelarPedido: '[data-cy="cancel-friend-request"]',
  botaoAceitarPedido: '[data-cy="accept-friend-request-for"]',
  botaoRecusarPedido: '[data-cy="decline-friend-request"]',
  botaoAmigos: '[data-cy="unfriend"]',

  // Menu "..." (denunciar / bloquear)
  botaoMenuModeracao: '[data-cy="toggle-public-profile-moderation-menu"]',
  opcaoDenunciar: '[data-cy="report-public-profile"]',
  opcaoBloquear: '[data-cy="block-public-profile-user"]',

  // Modal de denúncia
  modalDenuncia: "#contentReportModal",
  tituloDenuncia: "#contentReportTitle",
  motivoDenuncia: "#contentReportReasonSelect",
  detalhesDenuncia: "#contentReportDetailsInput",
  botaoEnviarDenuncia: '[data-cy="content-report-submit-button"]',

  // Cartão ao passar o mouse sobre o nome
  gatilhoCartao: (id) => `[data-user-hover="${id}"]`,
  cartao: "#userHoverCard",
  areaAmizadeCartao: "#userHoverCardFriendArea",
  botaoMensagemCartao: '[data-cy="hover-card-message"]',
};
