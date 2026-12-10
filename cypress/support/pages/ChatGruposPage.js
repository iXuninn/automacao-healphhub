import { ChatElements as el } from "../elements/ChatElements";
import AppPage from "./AppPage";
import ChatPage from "./ChatPage";

// Grupos do chat: criar, dados do grupo, participantes, link de convite, sair/apagar
const ESPERA_MENSAGEM = { timeout: 15000 };
const OK_OU_CACHE = [200, 304];

class ChatGruposPage {
  criarGrupo(nome, membro) {
    cy.intercept("POST", "**/api/web/chat/conversations/group").as("criarGrupo");
    cy.get(el.botaoNovoGrupo).click();
    cy.get(el.telaNovoGrupo).should("be.visible");
    cy.get(el.botaoCriarGrupo).should("be.disabled");
    cy.get(el.nomeNovoGrupo).type(nome, { delay: 0 });
    cy.contains(`${el.membrosNovoGrupo} label`, membro).find('input[type="checkbox"]').check();
    cy.get(el.botaoCriarGrupo).should("be.enabled").click();
    return cy.wait("@criarGrupo").then(({ response }) => {
      expect(response.statusCode, "grupo criado").to.eq(201);
      return response.body.conversationId;
    });
  }

  validarGrupoAberto(nome, participantes) {
    cy.get(el.telaConversa).should("be.visible");
    cy.get(el.nomeConversa).should("have.text", nome);
    cy.get(el.statusConversa).should("have.text", `${participantes} participantes`);
  }

  validarAvisoDoGrupo(texto) {
    cy.contains(`${el.mensagens} span`, texto, ESPERA_MENSAGEM).should("be.visible");
  }

  // ---------- Informações do grupo ----------
  abrirInformacoesDoGrupo() {
    cy.intercept("GET", "**/api/web/chat/conversations/*/group").as("dadosDoGrupo");
    cy.intercept("GET", "**/api/web/chat/conversations/*/participants").as("participantes");
    cy.get(el.statusConversa).click();
    cy.get(el.telaInfoGrupo).should("be.visible");
    cy.wait(["@dadosDoGrupo", "@participantes"]);
  }

  editarDadosDoGrupo(nome, descricao) {
    cy.intercept("PATCH", "**/api/web/chat/conversations/*/group").as("salvarGrupo");
    cy.get(el.nomeGrupo).clear();
    cy.get(el.nomeGrupo).type(nome, { delay: 0 });
    cy.get(el.descricaoGrupo).clear();
    cy.get(el.descricaoGrupo).type(descricao, { delay: 0 });
    cy.get(el.botaoSalvarGrupo).should("be.visible").click();
    return cy.wait("@salvarGrupo").then(({ request, response }) => {
      expect(response.statusCode, "grupo salvo").to.eq(200);
      expect(request.body, "dados enviados").to.deep.equal({ name: nome, description: descricao });
    });
  }

  validarDadosDoGrupo(nome, descricao) {
    cy.get(el.nomeGrupo).should("have.value", nome);
    cy.get(el.descricaoGrupo).should("have.value", descricao);
    cy.get(el.botaoSalvarGrupo).should("not.be.visible");
  }

  voltarDasInformacoes() {
    AppPage.esperarAvisosSumirem();
    cy.get('[data-cy="close-group-info"]').click();
  }

  // ---------- Participantes ----------
  linhaParticipante(nome) {
    return cy.contains(`${el.participantesGrupo} > div`, nome);
  }

  validarParticipante(nome, papel) {
    this.linhaParticipante(nome).should("be.visible");
    if (papel) this.linhaParticipante(nome).should("contain", papel);
  }

  validarSemParticipante(nome) {
    cy.get(el.participantesGrupo).should("not.contain", nome);
  }

  removerParticipante(nome) {
    cy.intercept("DELETE", "**/api/web/chat/conversations/*/participants/*").as("removerParticipante");
    ChatPage.aceitarConfirmacao("Remover este participante do grupo?");
    this.linhaParticipante(nome).find(el.botaoRemoverParticipante).click();
    cy.wait("@removerParticipante").its("response.statusCode").should("eq", 200);
  }

  // O app pergunta o número do contato numa caixa nativa (window.prompt): responde pelo nome
  adicionarParticipante(nome) {
    cy.intercept("POST", "**/api/web/chat/conversations/*/participants").as("adicionarParticipante");
    cy.window({ log: false }).then((win) => {
      cy.stub(win, "prompt")
        .callsFake((texto) => {
          const linha = texto.split("\n").find((item) => item.endsWith(`. ${nome}`));
          return linha ? linha.split(".")[0] : null;
        })
        .as("escolherContato");
    });
    cy.get(el.botaoAdicionarParticipante).click();
    cy.get("@escolherContato").should("have.been.calledOnce");
    cy.wait("@adicionarParticipante").its("response.statusCode").should("eq", 201);
  }

  // ---------- Link de convite ----------
  esperarLinkDeConvite() {
    return cy.get(el.linkConvite).should("contain", "/grupo/").invoke("text");
  }

  copiarConvite() {
    cy.window({ log: false }).then((win) => {
      cy.stub(win.navigator.clipboard, "writeText").resolves().as("copiarTexto");
    });
    cy.get(el.botaoCopiarConvite).click();
  }

  validarConviteCopiado(link) {
    cy.get("@copiarTexto").should("have.been.calledOnceWith", link);
  }

  redefinirConvite() {
    cy.intercept("POST", "**/api/web/chat/conversations/*/invite/reset").as("redefinirConvite");
    ChatPage.aceitarConfirmacao("Redefinir o link? O link atual para de funcionar.");
    cy.get(el.botaoRedefinirConvite).click();
    return cy.wait("@redefinirConvite").then(({ response }) => {
      expect(response.statusCode, "link redefinido").to.eq(200);
      return response.body.url;
    });
  }

  validarLinkDeConvite(link) {
    cy.get(el.linkConvite).should("have.text", link);
  }

  // Abre /grupo/<token> no ambiente local
  abrirConvite(token) {
    cy.intercept("GET", `**/api/web/chat/invites/${token}`).as("verConvite");
    cy.visit(`/grupo/${token}`);
    cy.wait("@verConvite").its("response.statusCode").should("be.oneOf", OK_OU_CACHE);
    cy.get(el.telaConvite).should("be.visible");
  }

  validarConvite(nome, participantes) {
    cy.get(`${el.corpoConvite} h3`).should("have.text", nome);
    cy.get(el.corpoConvite).should("contain", `${participantes} participantes`);
    cy.get(el.botaoEntrarNoGrupo).should("be.visible").and("have.text", "Entrar no grupo");
  }

  entrarNoGrupo() {
    cy.intercept("POST", "**/api/web/chat/invites/*/join").as("entrarNoGrupo");
    cy.get(el.botaoEntrarNoGrupo).click();
    cy.wait("@entrarNoGrupo").its("response.statusCode").should("eq", 200);
  }

  // ---------- Sair / apagar ----------
  sairDoGrupo() {
    cy.intercept("DELETE", "**/api/web/chat/conversations/*/participants/*").as("sairDoGrupo");
    ChatPage.aceitarConfirmacao("Sair deste grupo?");
    cy.get(el.botaoSairDoGrupo).click();
    cy.wait("@sairDoGrupo").its("response.statusCode").should("eq", 200);
  }

  validarGrupoSomenteLeitura() {
    cy.get(el.avisoSomenteLeitura).should("be.visible").and("have.text", "Você não faz mais parte deste grupo.");
    cy.get(el.campoMensagem).should("not.be.visible");
    cy.get(el.botaoApagarGrupo).should("be.visible");
  }

  apagarGrupo() {
    cy.intercept("GET", "**/api/web/chat/conversations").as("carregarConversas");
    cy.intercept("DELETE", "**/api/web/chat/conversations/*").as("apagarGrupo");
    ChatPage.aceitarConfirmacao("Apagar este grupo da sua lista? O histórico some só para você.");
    cy.get(el.botaoApagarGrupo).click();
    cy.wait("@apagarGrupo").its("response.statusCode").should("eq", 200);
    cy.wait("@carregarConversas");
  }
}

export default new ChatGruposPage();
