import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import ChatPage from "../pages/ChatPage";
import ChatGruposPage from "../pages/ChatGruposPage";
import { estadoChat } from "../chatEstado";
import { PESSOA, pessoaCriaGrupo, pessoaPegaConviteDoGrupo } from "../api/PessoaApi";

// Grupos do chat. A limpeza (sair e apagar todo grupo "[Automação]...") fica no After de chat.steps.js.
const ORIGEM = () => ({ Origin: Cypress.config("baseUrl") });

function minhaConta() {
  return cy.window({ log: false }).then((win) => JSON.parse(win.localStorage.getItem("healphhub_user")));
}

When("crio o grupo {string} com esse amigo", (nome) => {
  cy.get("@pessoa").then(({ nome: amigo }) =>
    ChatGruposPage.criarGrupo(nome, amigo).then((id) => {
      estadoChat.idGrupo = id;
    })
  );
});

// Criado pela API (com a minha sessão) e aberto pela lista de conversas
Given("que criei o grupo {string} com esse amigo", (nome) => {
  cy.get("@pessoa").then(({ id }) => {
    cy.request({
      method: "POST",
      url: "/api/web/chat/conversations/group",
      body: { name: nome, memberIds: [id] },
      headers: ORIGEM(),
      log: false,
    }).then(({ body }) => {
      estadoChat.idGrupo = body.conversationId;
    });
  });
  ChatPage.abrirGaveta();
  ChatPage.abrirConversaDaLista(nome);
});

Then("o grupo {string} deve abrir com {int} participantes", (nome, participantes) => {
  ChatGruposPage.validarGrupoAberto(nome, participantes);
});

Then("devo ver o aviso do grupo {string}", (texto) => {
  ChatGruposPage.validarAvisoDoGrupo(texto);
});

// ---------- Informações do grupo ----------
When("abro as informações do grupo", () => {
  ChatGruposPage.abrirInformacoesDoGrupo();
});

When("mudo o nome do grupo para {string} e a descrição para {string}", (nome, descricao) => {
  ChatGruposPage.editarDadosDoGrupo(nome, descricao);
});

Then("as informações do grupo devem mostrar o nome {string} e a descrição {string}", (nome, descricao) => {
  ChatGruposPage.validarDadosDoGrupo(nome, descricao);
});

When("volto para a conversa do grupo", () => {
  ChatGruposPage.voltarDasInformacoes();
});

// ---------- Participantes ----------
Then("devo aparecer como dono do grupo", () => {
  minhaConta().then(({ name }) => ChatGruposPage.validarParticipante(name, "dono"));
});

When("adiciono o segundo amigo ao grupo", () => {
  cy.get("@segundaPessoa").then(({ nome }) => ChatGruposPage.adicionarParticipante(nome));
});

Then("o segundo amigo deve aparecer entre os participantes", () => {
  cy.get("@segundaPessoa").then(({ nome }) => ChatGruposPage.validarParticipante(nome));
});

When("removo o segundo amigo do grupo", () => {
  cy.get("@segundaPessoa").then(({ nome }) => ChatGruposPage.removerParticipante(nome));
});

Then("o segundo amigo não deve aparecer entre os participantes", () => {
  cy.get("@segundaPessoa").then(({ nome }) => ChatGruposPage.validarSemParticipante(nome));
});

Then("devo ver o aviso do grupo de que adicionei e removi o segundo amigo", () => {
  cy.get("@segundaPessoa").then(({ nome }) => {
    ChatGruposPage.validarAvisoDoGrupo(`Você adicionou ${nome}`);
    ChatGruposPage.validarAvisoDoGrupo(`Você removeu ${nome}`);
  });
});

// ---------- Link de convite ----------
When("copio o link de convite", () => {
  // "static": guarda o texto de agora (sem isso o alias leria o campo de novo, já com o link novo)
  ChatGruposPage.esperarLinkDeConvite().as("linkDeConvite", { type: "static" });
  ChatGruposPage.copiarConvite();
});

Then("o link copiado deve ser o link de convite do grupo", () => {
  cy.get("@linkDeConvite").then((link) => ChatGruposPage.validarConviteCopiado(link));
});

When("redefino o link de convite", () => {
  ChatGruposPage.redefinirConvite().as("linkNovo");
});

Then("o link de convite deve mudar", () => {
  cy.get("@linkDeConvite").then((antigo) =>
    cy.get("@linkNovo").then((novo) => {
      expect(novo, "link novo").to.match(/\/grupo\/[^/]+$/).and.not.eq(antigo);
      ChatGruposPage.validarLinkDeConvite(novo);
    })
  );
});

Given("que uma delas criou o grupo {string} e me mandou o link de convite", (nome) => {
  cy.get("@segundaPessoa").then(({ id }) =>
    pessoaCriaGrupo(PESSOA, nome, [id]).then((idDoGrupo) =>
      pessoaPegaConviteDoGrupo(PESSOA, idDoGrupo).then((token) => cy.wrap(token, { log: false }).as("convite"))
    )
  );
});

// O link aponta para o endereço público do site: abro o mesmo caminho (/grupo/<token>) no ambiente local
When("abro o link de convite do grupo", () => {
  cy.get("@convite").then((token) => ChatGruposPage.abrirConvite(token));
});

Then("devo ver o convite do grupo {string} com {int} participantes", (nome, participantes) => {
  ChatGruposPage.validarConvite(nome, participantes);
});

When("entro no grupo pelo convite", () => {
  ChatGruposPage.entrarNoGrupo();
});

// ---------- Sair / apagar ----------
When("saio do grupo", () => {
  ChatGruposPage.sairDoGrupo();
});

Then("o grupo deve ficar só para leitura", () => {
  ChatGruposPage.validarGrupoSomenteLeitura();
});

When("apago o grupo da minha lista", () => {
  ChatGruposPage.apagarGrupo();
});

Then("o grupo {string} não deve aparecer na lista de conversas", (nome) => {
  ChatPage.validarConversaForaDaLista(nome);
});
