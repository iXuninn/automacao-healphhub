import { BuscaElements as el } from "../elements/BuscaElements";

// Título da seção (como aparece na tela) -> categoria usada no HTML
const CATEGORIAS = {
  Pessoas: "users",
  Instituições: "institutions",
  Comunidades: "communities",
  Eventos: "events",
  Vagas: "jobs",
};

class BuscaPage {
  // A busca só dispara com 2+ letras e depois de uma pausa de 250 ms na digitação
  buscar(texto) {
    cy.intercept("GET", "**/api/web/search?*").as("buscar");
    cy.get(el.campoBusca).clear();
    cy.get(el.campoBusca).type(texto);
    // 304 = mesma busca já feita antes (resposta em cache do navegador), também é sucesso
    if (texto.trim().length >= 2) cy.wait("@buscar").its("response.statusCode").should("be.oneOf", [200, 304]);
  }

  validarResultado(secao, texto) {
    const categoria = CATEGORIAS[secao];
    if (!categoria) throw new Error(`Seção desconhecida: "${secao}". Opções: ${Object.keys(CATEGORIAS).join(", ")}`);
    cy.get(el.resultados).should("be.visible").and("contain", secao);
    cy.get(el.itensDaCategoria(categoria)).should("contain", texto);
  }

  contarResultados(secao) {
    return cy.get(el.itensDaCategoria(CATEGORIAS[secao])).children();
  }

  validarQuantidadeResultados(secao, quantidade) {
    this.contarResultados(secao).should("have.length", quantidade);
  }

  carregarMais(secao) {
    const categoria = CATEGORIAS[secao];
    cy.intercept("GET", `**/api/web/search/${categoria}?*`).as("carregarMais");
    cy.get(`#globalSearchLoadMore-${categoria}`).should("be.visible").click();
    cy.wait("@carregarMais").its("response.statusCode").should("be.oneOf", [200, 304]);
  }

  validarSemCarregarMais(secao) {
    cy.get(`#globalSearchLoadMore-${CATEGORIAS[secao]}`).should("not.exist");
  }

  abrirResultado(texto) {
    cy.contains(`${el.resultados} p`, texto).click();
  }

  validarPerfilPublico(nome) {
    cy.get(el.telaPerfilPublico).should("be.visible");
    cy.get(el.nomePerfilPublico).should("have.text", nome);
    cy.get(el.resultados).should("not.be.visible");
  }

  validarSemResultados() {
    cy.get(el.resultados).should("be.visible").and("have.text", "Nenhum resultado encontrado.");
  }

  // Espera passar a pausa da digitação (250 ms) e confere que nenhuma busca foi enviada
  validarQueNaoBuscou() {
    // Espera proposital: provar que algo NÃO acontece exige deixar o tempo da pausa passar
    // eslint-disable-next-line cypress/no-unnecessary-waiting
    cy.wait(500);
    cy.get("@buscar.all").should("have.length", 0);
    this.validarResultadosFechados();
  }

  validarResultadosFechados() {
    cy.get(el.resultados).should("not.be.visible");
  }

  validarResultadosAbertos() {
    cy.get(el.resultados).should("be.visible");
  }

  apertarEsc() {
    cy.get(el.campoBusca).type("{esc}");
  }

  clicarFora() {
    cy.get("#view-inicio").click("topLeft");
  }
}

export default new BuscaPage();
