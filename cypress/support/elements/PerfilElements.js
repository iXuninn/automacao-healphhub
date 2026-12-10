// Página do próprio perfil (partials/view-perfil.html) e modal de edição (partials/modal-edit-profile.html)
export const PerfilElements = {
  tela: "#view-perfil",
  nome: '#view-perfil [data-current-user="name"]',
  bio: '#view-perfil [data-current-user="bio"]',

  // Abas: sobre, amigos, fotos, eventos, livros
  aba: (aba) => `[data-cy="switch-own-profile-tab-${aba}"]`,
  conteudoAba: (aba) => `#profile-tab-view-${aba}`,

  // Modal "Editar Perfil"
  botaoEditarPerfil: '#view-perfil [data-cy="open-edit-profile-modal"]',
  modalEdicao: "#editProfileModal",
  campoNome: "#editProfileNameInput",
  campoEmail: "#editProfileEmailInput",
  campoCpf: "#editProfileCpfInput",
  campoBio: "#editProfileBioInput",
  campoTelefone: "#editProfilePhoneInput",
  campoNascimento: "#editProfileBirthDateInput",
  campoUrlPersonalizada: "#editProfileUsernameInput",
  campoCep: "#editProfileCepInput",
  campoCidade: "#editProfileCityInput",
  campoPais: "#editProfileCountryInput",
  campoNumeroConselho: "#editProfileCouncilNumberInput",
  campoCompetencia: "#editProfileSkillInput",
  chipsCompetencias: "#editProfileSkillsChips",
  botaoRemoverChip: '[data-cy="remove-chip"]',
  linhaDaLista: "[data-list-row]",
  botaoRemoverLinha: '[data-cy="get-element-by-id"]',
  botaoSalvar: '[data-cy="edit-profile-save-button"]',

  // Currículo (partials/view-curriculo.html)
  botaoVerCurriculo: '[data-cy="profile-resume-button"]',
  telaCurriculo: "#view-curriculo",
  conteudoCurriculo: "#resumeCardContent",
  botaoVoltarDoCurriculo: '#view-curriculo [data-cy="show-user-profile"]',
  botaoImprimirCurriculo: '[data-cy="print-resume"]',

  // Aba Livros/Artigos
  campoTituloLeitura: "#profileReadingListTitleInput",
  campoAutorLeitura: "#profileReadingListAuthorInput",
  botaoAdicionarLeitura: '[data-cy="handle-add-reading-list-item"]',
  listaLeitura: "#profileReadingList",
  botaoRemoverLeitura: '[data-cy="handle-remove-reading-list-item"]',

  // Aba Fotos
  gradeFotos: "#profilePhotosGrid",
  botaoFechar: '[data-cy="close-edit-profile-modal"]',
  mensagemErro: "#editProfileError",
};
