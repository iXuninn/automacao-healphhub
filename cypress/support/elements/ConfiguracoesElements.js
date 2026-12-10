// Configurações e privacidade (partials/view-configuracoes.html)
export const ConfiguracoesElements = {
  tela: "#view-configuracoes",
  menuSecoes: "#view-configuracoes .settings-tab",
  // Seções: geral, seguranca, privacidade, idioma, acessibilidade
  secao: (secao) => `#settings-content-${secao}`,

  // Geral
  nomeGeral: '#settings-content-geral [data-current-user="name"]',
  emailGeral: '#settings-content-geral [data-current-user="email"]',

  // Segurança e login
  botaoAlterarSenha: '[data-cy="security-change-password-button"]',
  painelSenha: "#securityChangePasswordPanel",
  campoSenhaAtual: "#securityCurrentPasswordInput",
  campoNovaSenha: "#securityNewPasswordInput",
  campoConfirmarSenha: "#securityConfirmPasswordInput",
  botaoSalvarSenha: '[data-cy="security-change-password-submit"]',
  erroSenha: "#securityChangePasswordError",
  statusDoisFatores: "#securityTwoFactorStatus",

  // Privacidade e idioma
  seletorVisibilidadePerfil: "#privacyProfileVisibilitySelect",
  seletorIdioma: "#languagePreferenceSelect",
  erroVisibilidade: "#privacyProfileVisibilityError",

  tituloIdioma: "#settings-content-idioma h3",
  erroIdioma: "#languagePreferenceError",
  chaveSugestoesPlus: "#privacyPlusNudgesToggle",
  botaoExportarDados: '[data-cy="handle-export-my-data"]',

  // Confirmação de email (só aparece para conta com email não confirmado)
  avisoEmailNaoConfirmado: "#generalEmailVerificationNotice",
  botaoReenviarCodigo: '[data-cy="general-resend-verification-button"]',
  mensagemCodigoEnviado: "#generalResendVerificationSent",
  campoCodigoEmail: "#generalEmailVerificationCode",
  botaoConfirmarEmail: '[data-cy="handle-confirm-email-verification"]',
  erroConfirmacaoEmail: "#generalEmailVerificationError",

  // Tela e Acessibilidade (o conteúdo é copiado para dentro da seção ao abrir)
  botaoFonte: (tamanho) => `#settings-content-acessibilidade [data-cy="font-btn-${tamanho}"]`,
  seletorDaltonismo: "#settings-content-acessibilidade select",

  // Excluir conta (só validações da tela)
  botaoExcluirConta: '[data-cy="privacy-delete-account-toggle"]',
  painelExcluirConta: "#privacyDeleteAccountPanel",
  campoSenhaExclusao: "#privacyDeleteAccountPassword",
  campoConfirmacaoExclusao: "#privacyDeleteAccountConfirmText",
  botaoConfirmarExclusao: '[data-cy="handle-delete-account"]',
  erroExclusao: "#privacyDeleteAccountError",
};
