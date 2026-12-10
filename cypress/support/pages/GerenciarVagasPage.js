import el from "../elements/VagasElements";
import AppPage from "./AppPage";

const FILTROS = { Todas: "all", Abertas: "aberta", Fechadas: "fechada" };

// Janela de publicar/editar vaga e a tela "Gerenciar vagas"
class GerenciarVagasPage {
  // ---------- Janela da vaga ----------
  abrirPublicacaoPeloMural() {
    cy.get(el.botaoPublicar).should("be.visible").click();
    this.validarJanela("Publicar vaga");
  }

  validarJanela(titulo) {
    cy.get(el.modalVaga).should("be.visible");
    cy.get(el.tituloModalVaga).should("have.text", titulo);
  }

  // dados: { campo: valor } com os nomes de VagasElements.campoVaga
  preencher(dados) {
    Object.entries(dados).forEach(([campo, valor]) => {
      const seletor = el.campoVaga[campo];
      if (!seletor) throw new Error(`Campo da vaga desconhecido: "${campo}"`);
      cy.get(seletor).then(($campo) => {
        if ($campo.is("select")) {
          cy.get(seletor).select(valor);
        } else {
          cy.get(seletor).clear();
          cy.get(seletor).type(valor);
        }
      });
    });
  }

  // Salva e devolve a requisição (POST na criação, PUT na edição)
  salvar(metodo) {
    const rota = metodo === "POST" ? "**/api/web/institutions/*/jobs" : "**/api/web/institutions/*/jobs/*";
    cy.intercept(metodo, rota).as("salvarVaga");
    cy.get(el.botaoSalvarVaga).click();
    return cy.wait("@salvarVaga");
  }

  salvarSemEnviar() {
    cy.intercept("POST", "**/api/web/institutions/*/jobs", cy.spy().as("envioDeVaga"));
    cy.get(el.botaoSalvarVaga).click();
  }

  validarNadaEnviado() {
    cy.get("@envioDeVaga").should("not.have.been.called");
  }

  validarErro(texto) {
    cy.get(el.erroVaga).should("be.visible").and("contain.text", texto);
  }

  validarJanelaFechada() {
    cy.get(el.modalVaga).should("not.be.visible");
  }

  // ---------- Gerenciar vagas ----------
  abrirGestao() {
    cy.intercept("GET", "**/api/web/jobs/managed").as("vagasGerenciadas");
    cy.get(el.botaoGerenciar).should("be.visible").click();
    cy.wait("@vagasGerenciadas");
    cy.get(el.telaGestao).should("be.visible");
  }

  cartao(titulo) {
    return cy.contains(el.cartaoGestao, titulo);
  }

  // Cada conferência busca o cartão de novo: o site redesenha a lista inteira depois de cada
  // ação, e um .within() preso ao cartão antigo nunca veria o texto novo.
  validarVaga(titulo, textos) {
    this.cartao(titulo).should("be.visible");
    textos.forEach((texto) => this.cartao(titulo).should("contain.text", texto));
  }

  validarForaDaLista(titulo) {
    cy.get(el.listaGestao).should("not.contain.text", titulo);
  }

  validarMensagem(texto) {
    cy.get(el.listaGestao).should("contain.text", texto);
  }

  filtrar(nome) {
    cy.get(el.filtroGestao(FILTROS[nome])).click();
    cy.get(el.filtroGestao(FILTROS[nome])).should("have.class", "text-white");
  }

  alternarStatus(titulo) {
    cy.intercept("PUT", "**/api/web/institutions/*/jobs/*").as("statusDaVaga");
    cy.intercept("GET", "**/api/web/jobs/managed").as("listaRecarregada");
    this.cartao(titulo).find(el.botaoFecharReabrir).click();
    cy.wait("@statusDaVaga").its("response.statusCode").should("eq", 200);
    // Depois de salvar, o site busca a lista de novo e a redesenha
    cy.wait("@listaRecarregada");
  }

  editar(titulo) {
    this.cartao(titulo).find(el.botaoEditar).click();
    this.validarJanela("Editar vaga");
  }

  excluir(titulo, mensagemConfirmacao) {
    cy.intercept("DELETE", "**/api/web/institutions/*/jobs/*").as("excluirVaga");
    this.cartao(titulo).find(el.botaoExcluir).click();
    cy.contains(mensagemConfirmacao).should("be.visible");
    AppPage.confirmarDialogo();
    cy.wait("@excluirVaga").its("response.statusCode").should("eq", 200);
  }

  abrirCandidatos(titulo, idVaga) {
    cy.intercept("GET", "**/api/web/institutions/*/jobs/*/applications").as("candidatos");
    this.cartao(titulo).find(el.botaoCandidatos).click();
    cy.wait("@candidatos");
    return cy.get(el.painelCandidatos(idVaga)).should("be.visible");
  }

  candidato(idVaga, nome) {
    return cy.contains(`${el.painelCandidatos(idVaga)} > div`, nome);
  }

  // A lista recarrega duas vezes depois da troca: espero o PUT e a nova lista de candidatos
  mudarStatus(idVaga, nome, rotulo) {
    cy.intercept("PUT", "**/api/web/institutions/*/jobs/*/applications/*").as("statusCandidatura");
    cy.intercept("GET", "**/api/web/institutions/*/jobs/*/applications").as("candidatosDeNovo");
    this.candidato(idVaga, nome).find("select").select(rotulo);
    cy.wait("@statusCandidatura").its("response.statusCode").should("eq", 200);
    cy.wait("@candidatosDeNovo");
  }

  validarStatusDoCandidato(idVaga, nome, rotulo) {
    this.candidato(idVaga, nome).find("select option:selected").should("have.text", rotulo);
  }
}

export default new GerenciarVagasPage();
