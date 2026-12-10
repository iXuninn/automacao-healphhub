// Seletores da tela de Vagas (mural), da candidatura, de "Minhas candidaturas" e de "Gerenciar vagas"
export default {
  // ---------- Mural ----------
  tela: "#view-marketplace",
  grade: "#marketplaceGrid",
  cartao: (id) => `#marketplaceJob-${id}`,
  categoria: (id) => `[data-cy="mkt-category-${id}"]`,
  filtroProfissao: "#marketplaceProfessionFilter",
  busca: "#marketplaceSearch",
  botaoCandidatar: '[data-cy="marketplace-apply-job"]',
  botaoPublicar: "#marketplacePostJobButton",
  botaoGerenciar: "#marketplaceManageJobsButton",
  convitePublicar: "#marketplacePostJobCta",
  botaoMinhasCandidaturas: '[data-cy="show-my-applications-page"]',

  // ---------- Janela de candidatura ----------
  modalCandidatura: "#applicationModal",
  tituloModalCandidatura: "#applicationModalTitle",
  vagaDaCandidatura: "#applicationModalJobTitle",
  mensagemCandidatura: "#applicationMessageInput",
  curriculo: "#cvFileInput",
  erroCandidatura: "#applicationError",
  botaoEnviarCandidatura: '[data-cy="application-submit-button"]',
  sucessoCandidatura: "#applicationSuccessMessage",
  botaoFecharSucesso: '[data-cy="close-application-modal-3"]',

  // ---------- Minhas candidaturas ----------
  telaCandidaturas: "#view-minhas-candidaturas",
  listaCandidaturas: "#myApplicationsList",
  cartaoCandidatura: "#myApplicationsList > div",
  botaoRetirar: '[data-cy="handle-withdraw-application"]',

  // ---------- Janela de publicar/editar vaga ----------
  modalVaga: "#institutionJobModal",
  tituloModalVaga: "#institutionJobModalTitle",
  campoVaga: {
    título: "#institutionJobTitleInput",
    descrição: "#institutionJobDescriptionInput",
    requisitos: "#institutionJobRequirementsInput",
    modalidade: "#institutionJobLocationInput",
    "tipo de contrato": "#institutionJobEmploymentTypeInput",
    "salário mínimo": "#institutionJobSalaryMinInput",
    "salário máximo": "#institutionJobSalaryMaxInput",
    período: "#institutionJobSalaryPeriodInput",
    profissão: "#institutionJobTargetProfessionInput",
  },
  erroVaga: "#institutionJobModalError",
  botaoSalvarVaga: '[data-cy="institution-job-save-button"]',

  // ---------- Gerenciar vagas ----------
  telaGestao: "#view-gerenciar-vagas",
  listaGestao: "#managedJobsList",
  cartaoGestao: "#managedJobsList > div",
  filtroGestao: (status) => `[data-cy="set-managed-jobs-status-filter-${status}"]`,
  botaoPublicarGestao: "#managedJobsPublishButton",
  botaoCandidatos: '[data-cy="toggle-managed-job-applicants"]',
  botaoEditar: '[data-cy="handle-edit-managed-job"]',
  botaoFecharReabrir: '[data-cy="handle-toggle-managed-job-status"]',
  botaoExcluir: '[data-cy="handle-delete-managed-job"]',
  painelCandidatos: (id) => `#managedJobApplicants-${id}`,
};
