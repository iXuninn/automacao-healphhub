export const CadastroElements = {
  visaoCadastro: "#signupView",
  rotuloEtapa: "#signupStepLabel",
  nomeEtapa: "#signupStepName",
  botaoAvancar: '[data-cy="signup-next-button"]',
  botaoVoltar: '[data-cy="signup-back-button"]',

  // Etapa 1 - Conta
  campoNome: "#signupName",
  campoEmail: "#signupEmail",
  campoSenha: "#signupPassword",
  campoConfirmarSenha: "#signupPasswordConfirm",
  botaoMostrarSenha: '[data-cy="toggle-password-visibility-signup-password"]',
  botaoMostrarConfirmarSenha: '[data-cy="toggle-password-visibility-signup-password-confirm"]',

  // Etapa 2 - Dados pessoais
  botaoDdi: '[data-cy="signup-ddi-button"]',
  campoTelefone: "#signupPhone",
  campoNascimento: "#signupBirthDate",
  campoCidade: "#signupCity",
  campoCep: "#signupCep",
  campoCpf: "#signupCpf",

  // Etapa 3 - Profissional
  selectProfissao: "#signupProfession",
  selectPais: "#signupCountry",
  selectConselho: "#signupCouncilType",
  campoNumeroRegistro: "#signupCouncilNumber",
  selectUf: "#signupCouncilState",
  campoEmpresa: "#signupCompany",

  // Etapa 4 - Formação
  botaoAdicionarFormacao: '[data-cy="add-list-row-signup-education-list-education"]',
  botaoAdicionarExperiencia: '[data-cy="add-list-row-signup-experience-list-experience"]',
  botaoAdicionarCurso: '[data-cy="add-list-row-signup-courses-list-courses"]',

  // Etapa 5 - Competências
  campoCompetencia: "#signupSkillInput",
  chipsCompetencias: "#signupSkillsChips",
  botaoAdicionarRedeSocial: '[data-cy="add-list-row-signup-social-links-list-social-links"]',

  // Etapa 6 - Fotos
  checkboxTermos: "#signupTermsAccepted",

  // Etapa 7 - Verificação (2FA obrigatório)
  conteudo2FA: "#signup2FASetupContent",
  segredo2FA: "#signup2FASecret",
  campoCodigo2FA: "#signup2FACode",
  botaoConfirmar2FA: '[data-cy="signup2-fa-confirm-button"]',
};
