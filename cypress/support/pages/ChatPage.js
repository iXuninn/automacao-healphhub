import { ChatElements as el } from "../elements/ChatElements";
import AppPage from "./AppPage";

// Mensagens novas chegam pelo socket (ou pelo polling de 4 s, se o socket cair)
const ESPERA_MENSAGEM = { timeout: 15000 };
// GET repetido pode voltar 304 (resposta igual à que o navegador já tem)
const OK_OU_CACHE = [200, 304];

const ABAS = { Conversas: el.abaConversas, Contatos: el.abaContatos };

class ChatPage {
  // ---------- Gaveta ----------
  abrirGaveta() {
    cy.intercept("GET", "**/api/web/chat/conversations").as("carregarConversas");
    cy.get(el.botaoAbrir).click();
    cy.get(el.gaveta).should("not.have.class", "chat-drawer-closed");
    cy.wait("@carregarConversas").its("response.statusCode").should("be.oneOf", OK_OU_CACHE);
  }

  // Bug B-04 (docs/mapa-de-cenarios.md): "Reagir" e "Editar" redesenham a lista de mensagens no
  // próprio clique, e o "clicar fora fecha o chat" (ui-shell.js) vê o botão já fora da página e
  // fecha a gaveta. Reabro para seguir o fluxo (o estado da conversa continua lá).
  reabrirSeFechou() {
    cy.get(el.gaveta).then(($gaveta) => {
      if ($gaveta.hasClass("chat-drawer-closed")) {
        Cypress.log({ name: "bug B-04", message: "a gaveta do chat fechou sozinha; reabrindo" });
        cy.get(el.botaoAbrir).click();
      }
    });
    cy.get(el.gaveta).should("not.have.class", "chat-drawer-closed");
  }

  fecharGaveta() {
    cy.get(el.botaoFechar).click();
  }

  validarGavetaAberta() {
    cy.get(el.gaveta).should("not.have.class", "chat-drawer-closed");
    cy.get(el.abaConversas).should("be.visible").and("have.text", "Conversas");
    cy.get(el.abaContatos).should("be.visible").and("have.text", "Contatos");
  }

  validarGavetaFechada() {
    cy.get(el.gaveta).should("have.class", "chat-drawer-closed");
  }

  abrirAba(nome) {
    cy.get(ABAS[nome]).click();
  }

  validarContato(nome) {
    cy.contains(`${el.listaContatos} h4`, nome).should("be.visible");
  }

  // ---------- Abrir conversa ----------
  esperarConversaAberta() {
    cy.wait("@carregarMensagens").its("response.statusCode").should("be.oneOf", OK_OU_CACHE);
  }

  abrirContato(nome) {
    cy.intercept("GET", "**/api/web/chat/conversations/*/messages*").as("carregarMensagens");
    cy.contains(`${el.listaContatos} h4`, nome).click();
    this.esperarConversaAberta();
  }

  abrirConversaDaLista(nome) {
    cy.intercept("GET", "**/api/web/chat/conversations/*/messages*").as("carregarMensagens");
    cy.contains(`${el.listaConversas} h4`, nome).click();
    this.esperarConversaAberta();
  }

  // Botão "Mensagem" do perfil público (o perfil já precisa estar aberto)
  clicarEmMensagemNoPerfil(textoDoBotao) {
    cy.intercept("POST", "**/api/web/chat/conversations").as("abrirConversa");
    cy.intercept("GET", "**/api/web/chat/conversations/*/messages*").as("carregarMensagens");
    cy.get(el.botaoMensagemPerfil).should("be.visible").and("contain", textoDoBotao).click();
    return cy.wait("@abrirConversa");
  }

  validarConversaAberta(nome) {
    cy.get(el.telaConversa).should("be.visible");
    cy.get(el.nomeConversa).should("contain", nome);
    cy.get(el.campoMensagem).should("be.enabled");
  }

  validarErroAoAbrirConversa(mensagem) {
    cy.get(el.mensagens).should("contain", mensagem);
    cy.get(el.campoMensagem).should("be.disabled");
    cy.get(el.botaoEnviar).should("be.disabled");
  }

  validarPreviaNaLista(nome, texto) {
    cy.contains(`${el.listaConversas} h4`, nome, ESPERA_MENSAGEM).parents("[data-name]").should("contain", texto);
  }

  validarConversaForaDaLista(nome) {
    cy.get(el.listaConversas).should("not.contain", nome);
  }

  // ---------- Mensagens ----------
  enviarMensagem(texto) {
    cy.intercept("POST", "**/api/web/chat/conversations/*/messages").as("enviarMensagem");
    cy.get(el.campoMensagem).type(texto, { delay: 0 });
    cy.get(el.botaoEnviar).click();
    return cy.wait("@enviarMensagem").then(({ response }) => {
      expect(response.statusCode, "mensagem enviada").to.eq(201);
      return response.body.message;
    });
  }

  // A lista é redesenhada a cada evento: sempre busca a linha de novo pelo texto
  linha(texto) {
    return cy.contains(`${el.mensagens} ${el.linhaMensagem}`, texto, ESPERA_MENSAGEM);
  }

  validarMensagem(texto) {
    this.linha(texto).should("be.visible");
  }

  validarCampoVazio() {
    cy.get(el.campoMensagem).should("have.value", "");
  }

  // Diálogos nativos do navegador (window.confirm): confere o texto e aceita
  aceitarConfirmacao(mensagem) {
    cy.once("window:confirm", (texto) => {
      expect(texto, "pergunta de confirmação").to.eq(mensagem);
      return true;
    });
  }

  editarMensagem(textoAtual, textoNovo) {
    cy.intercept("PATCH", "**/api/web/chat/conversations/*/messages/*").as("editarMensagem");
    this.linha(textoAtual).find(el.botaoEditar).click();
    this.reabrirSeFechou();
    cy.get(el.campoEdicao).should("have.value", textoAtual);
    // Troca o texto numa ação só e confere antes de enviar: o chat pode se redesenhar entre um
    // "limpar" e um "digitar" separados (ex.: chega a confirmação de leitura) e juntar os dois textos
    cy.get(el.campoEdicao).type(`{selectall}{backspace}${textoNovo}`, { delay: 0 });
    cy.get(el.campoEdicao).should("have.value", textoNovo);
    cy.get(el.campoEdicao).type("{enter}", { delay: 0 });
    cy.wait("@editarMensagem").its("response.statusCode").should("eq", 200);
  }

  validarMensagemEditada(texto) {
    this.linha(texto).should("contain", "editada");
  }

  apagarMensagem(texto) {
    cy.intercept("DELETE", "**/api/web/chat/conversations/*/messages/*").as("apagarMensagem");
    this.aceitarConfirmacao("Apagar esta mensagem para todos?");
    this.linha(texto).find(el.botaoApagar).click();
    cy.wait("@apagarMensagem").its("response.statusCode").should("eq", 200);
  }

  validarMensagemApagada(texto) {
    cy.get(el.mensagens).should("contain", "Mensagem apagada").and("not.contain", texto);
  }

  responder(texto) {
    this.linha(texto).find(el.botaoResponder).click();
  }

  validarBarraDeResposta(nome, texto) {
    cy.get(el.barraResposta).should("be.visible");
    cy.get(el.nomeBarraResposta).should("have.text", nome);
    cy.get(el.textoBarraResposta).should("have.text", texto);
  }

  validarCitacao(textoResposta, nome, textoOriginal) {
    this.linha(textoResposta).find(el.citacao).should("contain", nome).and("contain", textoOriginal);
    cy.get(el.barraResposta).should("not.be.visible");
  }

  reagir(texto, emoji) {
    cy.intercept("POST", "**/api/web/chat/conversations/*/messages/*/reactions").as("reagir");
    this.linha(texto).find(el.botaoReagir).click();
    this.reabrirSeFechou();
    this.linha(texto).contains(el.emojiReacao, emoji).click();
    cy.wait("@reagir").its("response.statusCode").should("eq", 201);
  }

  validarReacao(texto, emoji, quantidade) {
    this.linha(texto).find(el.reacao).should("have.length", 1).invoke("text").invoke("trim").should("eq", `${emoji} ${quantidade}`);
  }

  removerReacao(texto) {
    cy.intercept("DELETE", "**/api/web/chat/conversations/*/messages/*/reactions").as("removerReacao");
    this.linha(texto).find(el.reacao).click();
    cy.wait("@removerReacao").its("response.statusCode").should("eq", 200);
  }

  validarSemReacao(texto) {
    this.linha(texto).find(el.reacao).should("not.exist");
  }

  // ---------- Silenciar ----------
  silenciar(opcao) {
    cy.intercept("PUT", "**/api/web/chat/conversations/*/mute").as("silenciar");
    AppPage.esperarAvisosSumirem();
    cy.get(el.botaoSilenciar).click();
    cy.contains(`${el.menuSilenciar} ${el.opcaoSilenciar}`, opcao).click();
    cy.wait("@silenciar").its("response.statusCode").should("eq", 200);
  }

  validarSinoSilenciado(silenciado) {
    cy.get(`${el.botaoSilenciar} i`).should("have.class", silenciado ? "fa-bell-slash" : "fa-bell");
  }

  // ---------- Contador de não lidas ----------
  lerNaoLidasPelaApi() {
    return cy.request({ url: "/api/web/chat/unread-count", log: false }).its("body.count");
  }

  validarContadorVisivel() {
    cy.get(el.contadorNaoLidas, ESPERA_MENSAGEM).should("be.visible").invoke("text").should("match", /^([1-9]|9\+)$/);
  }

}

export default new ChatPage();
