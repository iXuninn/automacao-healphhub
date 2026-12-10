// Biblioteca — partials/view-biblioteca.html, modal-submit-trabalho.html e assets/js/library.js
export const BibliotecaElements = {
  tela: "#view-biblioteca",
  busca: "#librarySearchInput",
  secao: (id) => `[data-cy="switch-library-filter-${id}"]`,
  contadorSecao: (filtro) => `[data-library-count="${filtro}"]`,
  tituloSecao: "#libraryFilterTitle",
  grade: "#library-trabalhos-grid",
  cartao: "#library-trabalhos-grid > a",
  botaoEnviar: '[data-cy="open-submit-trabalho-modal"]',

  // Modal de envio
  modal: "#submitTrabalhoModal",
  titulo: "#trabalhoTitle",
  descricao: "#trabalhoDescription",
  tipo: (valor) => `input[name="trabalhoWorkType"][value="${valor}"]`,
  campoSubtipo: "#trabalhoSubtypeField",
  subtipo: "#trabalhoSubtype",
  arquivo: "#trabalhoFile",
  erro: "#submitTrabalhoError",
  botaoConfirmar: '[data-cy="submit-trabalho-button"]',
};
