// Seletores das abas Arquivos e Avaliações e da janela Matrículas (incluídos em InstituicoesElements)
export default {
  // Aba Arquivos
  arquivos: {
    caixaEnviar: "#institutionAddFileBox",
    campo: "#institutionFileInput",
    lista: "#institutionFilesList",
    item: "#institutionFilesList > div",
    remover: '[data-cy="handle-delete-institution-file"]',
  },
  // Aba Avaliações
  avaliacoes: {
    secao: "#institutionReviewsSection",
    resumo: "#institutionReviewsSection > div:first-child",
    estrela: '[data-cy="review-rating-star"]',
    estrelasMarcadas: "#institutionReviewStarsInput .fa-solid",
    comentario: "#institutionReviewCommentInput",
    enviar: '[data-cy="handle-submit-institution-review"]',
    removerMinha: '[data-cy="handle-delete-institution-review"]',
    denunciar: '[data-cy="handle-report-institution-review"]',
    item: "#institutionReviewsSection > div.py-3",
    estrelaCheia: ".fa-solid.fa-star",
  },
  // Folha de opções do site (showActionSheet)
  folhaDeOpcoes: {
    opcao: '[data-cy="notify-choice"]',
  },
  // Janela "Matrículas" (Configurações de instituição de ensino)
  matriculas: {
    secao: "#institutionRegistrationNumbersSection",
    abrir: '[data-cy="open-institution-registration-numbers-modal"]',
    janela: "#institutionRegistrationNumbersModal",
    numeros: "#institutionRegistrationNumbersInput",
    adicionar: '[data-cy="handle-add-institution-registration-numbers"]',
    busca: "#institutionRegistrationNumbersSearchInput",
    lista: "#institutionRegistrationNumbersList",
    item: "#institutionRegistrationNumbersList > div",
    alternar: '[data-cy="handle-toggle-institution-registration-number"]',
    paginacao: "#institutionRegistrationNumbersPagination",
    proxima: '[data-cy="registration-numbers-next-page"]',
    anterior: '[data-cy="registration-numbers-prev-page"]',
  },
};
