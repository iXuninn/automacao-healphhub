// Gaveta de mensagens (chat) — allpages.html + assets/js/chat.js
export const ChatElements = {
  botaoAbrir: '[data-cy="chat-toggle-btn"]',
  contadorNaoLidas: "#chatUnreadBadge",
  gaveta: "#chatDrawer",
  botaoFechar: '[data-cy="toggle-chat-drawer"]',
  abaConversas: '[data-cy="switch-chat-view-conversas"]',
  abaContatos: '[data-cy="switch-chat-view-contatos"]',
  botaoNovoGrupo: '[data-cy="open-new-group-screen"]',
  listaConversas: "#chat-view-conversas",
  listaContatos: "#chat-view-contatos",

  // Conversa aberta (1:1 ou grupo)
  telaConversa: "#chat-view-conversa-individual",
  nomeConversa: "#chatConvHeaderName",
  statusConversa: "#chatConvHeaderStatus",
  mensagens: "#chatConvMessages",
  linhaMensagem: '[id^="chatMsg"]',
  campoMensagem: "#chatMessageInput",
  botaoEnviar: '[data-cy="chat-send-button"]',

  // Ações em cada mensagem
  botaoReagir: '[data-cy="toggle-chat-reaction-picker"]',
  emojiReacao: '[data-cy="send-chat-reaction"]',
  reacao: '[data-cy="remove-chat-reaction"]',
  botaoResponder: '[data-cy="start-chat-reply"]',
  botaoEditar: '[data-cy="start-editing-chat-message"]',
  botaoApagar: '[data-cy="delete-chat-message"]',
  campoEdicao: '[id^="chatEditInput"]',
  barraResposta: "#chatReplyBar",
  nomeBarraResposta: "#chatReplyBarName",
  textoBarraResposta: "#chatReplyBarText",
  citacao: '[data-cy="scroll-to-chat-message"]',

  // Silenciar
  botaoSilenciar: '[data-cy="chat-mute-button"]',
  menuSilenciar: "#chatMuteMenu",
  opcaoSilenciar: '[data-cy="set-chat-mute"]',

  // Novo grupo
  telaNovoGrupo: "#chat-view-novo-grupo",
  nomeNovoGrupo: "#newGroupNameInput",
  membrosNovoGrupo: "#newGroupMembersList",
  botaoCriarGrupo: '[data-cy="create-group-button"]',

  // Informações do grupo
  telaInfoGrupo: "#chat-view-grupo-info",
  nomeGrupo: "#groupInfoNameInput",
  descricaoGrupo: "#groupInfoDescriptionInput",
  botaoSalvarGrupo: '[data-cy="group-info-save-name-button"]',
  participantesGrupo: "#groupInfoMembersList",
  botaoRemoverParticipante: '[data-cy="remove-group-member-prompt"]',
  botaoAdicionarParticipante: '[data-cy="open-add-group-member-screen"]',
  linkConvite: "#groupInfoInviteUrl",
  botaoCopiarConvite: '[data-cy="copy-group-invite-link"]',
  botaoRedefinirConvite: '[data-cy="reset-group-invite-link"]',
  botaoSairDoGrupo: '[data-cy="group-info-leave-button"]',
  avisoSomenteLeitura: "#chatReadOnlyNoticeText",
  botaoApagarGrupo: '[data-cy="chat-read-only-delete-button"]',

  // Convite para grupo (/grupo/<token>)
  telaConvite: "#chat-view-group-invite",
  corpoConvite: "#chatGroupInviteBody",
  botaoEntrarNoGrupo: '[data-cy="chat-group-invite-join-button"]',

  // Perfil público
  botaoMensagemPerfil: '[data-cy="public-profile-message-button"]',
};
