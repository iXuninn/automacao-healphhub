import { NotificacoesElements as el } from "../elements/NotificacoesElements";

const ABAS = { Novas: el.abaNovas, Lidas: el.abaLidas };
// A aba ativa fica com fundo azul e texto branco
const CLASSE_ABA_ATIVA = "text-white";

function seletorDaAba(nome) {
  const seletor = ABAS[nome];
  if (!seletor) throw new Error(`Aba desconhecida: "${nome}". Opções: ${Object.keys(ABAS).join(", ")}`);
  return seletor;
}

class NotificacoesPage {
  abrirPainel() {
    cy.intercept("GET", "**/api/web/notifications").as("carregarNotificacoes");
    // O painel leva 180 ms para fechar de vez: clicar antes disso fecharia de novo em vez de abrir
    cy.get(el.painel).should("have.class", "hidden");
    cy.get(el.botaoSino).click();
    cy.wait("@carregarNotificacoes").its("response.statusCode").should("eq", 200);
    cy.get(el.painel).should("be.visible").and("not.have.class", "opacity-0");
  }

  validarAbaAtiva(nome) {
    cy.get(seletorDaAba(nome)).should("have.class", CLASSE_ABA_ATIVA);
  }

  abrirAba(nome) {
    cy.get(seletorDaAba(nome)).click();
    this.validarAbaAtiva(nome);
  }

  validarContadorVisivel() {
    cy.get(el.contador).should("be.visible").invoke("text").should("match", /^([1-9]|9\+)$/);
  }

  notificacaoDe(nome) {
    return cy.contains(el.itens, nome);
  }

  validarNotificacao(nome, texto) {
    this.notificacaoDe(nome).should("be.visible").and("contain", texto);
  }

  validarSemNotificacaoDe(nome) {
    cy.get(el.lista).should("not.contain", nome);
  }

  clicarNaNotificacao(nome) {
    this.notificacaoDe(nome).find("p").first().click();
  }

  recusarAmizadePelaNotificacao(nome) {
    cy.intercept("DELETE", "**/api/web/friends/*").as("recusarAmizade");
    this.notificacaoDe(nome).find(el.botaoRecusarAmizade).click();
    cy.wait("@recusarAmizade").its("response.statusCode").should("eq", 200);
  }

  limparTudo() {
    cy.get(el.botaoLimparTudo).click();
  }

  validarListaVazia(mensagem) {
    cy.get(el.itens).should("not.exist");
    cy.get(el.lista).should("contain", mensagem);
  }
}

export default new NotificacoesPage();
