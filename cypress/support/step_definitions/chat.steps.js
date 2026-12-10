import { Before, After, Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import AppPage from "../pages/AppPage";
import ChatPage from "../pages/ChatPage";
import {
  PESSOA,
  idDaContaDeTeste,
  pessoaAbreConversa,
  pessoaEnviaMensagem,
  pessoaLeMensagens,
} from "../api/PessoaApi";
import { estadoChat } from "../chatEstado";

// As pessoas do cenário (amigos descartáveis) são criadas e apagadas em pessoas.steps.js; apagar a
// conta delas leva junto as conversas 1:1. Grupos continuam existindo: no fim, a conta de teste sai
// de todo grupo "[Automação]..." e apaga da própria lista (pega também sobras de cenários que falharam).
const PREFIXO_GRUPO = "[Automação]";
const ORIGEM = () => ({ Origin: Cypress.config("baseUrl") });

Before({ tags: "@chat" }, () => {
  estadoChat.idGrupo = null;
});

After({ tags: "@chat" }, () => {
  cy.request({ url: "/api/web/users/me", log: false }).then(({ body }) => {
    const meuId = body.user.id;
    cy.request({ url: "/api/web/chat/conversations", log: false })
      .its("body.conversations")
      .then((conversas) => {
        conversas
          .filter((conversa) => conversa.is_group && (conversa.group_name || "").startsWith(PREFIXO_GRUPO))
          .forEach((grupo) => {
            const base = `/api/web/chat/conversations/${grupo.conversation_id}`;
            if (grupo.is_active_member) {
              cy.request({ method: "DELETE", url: `${base}/participants/${meuId}`, headers: ORIGEM(), log: false });
            }
            cy.request({ method: "DELETE", url: base, headers: ORIGEM(), log: false });
          });
      });
  });
});

// Conversa 1:1 entre a pessoa e a conta de teste (a pessoa abre ou reaproveita)
function conversaDaPessoaComigo() {
  return idDaContaDeTeste().then((meuId) => pessoaAbreConversa(PESSOA, meuId));
}

// A conversa que a pessoa enxerga: o grupo aberto no cenário ou a 1:1 comigo
function conversaDoCenario() {
  return estadoChat.idGrupo ? cy.wrap(estadoChat.idGrupo, { log: false }) : conversaDaPessoaComigo();
}

// ---------- Gaveta ----------
When("abro a caixa de mensagens", () => {
  ChatPage.abrirGaveta();
});

When("fecho a caixa de mensagens", () => {
  ChatPage.fecharGaveta();
});

Then("devo ver as abas de Conversas e Contatos", () => {
  ChatPage.validarGavetaAberta();
});

Then("a caixa de mensagens deve estar fechada", () => {
  ChatPage.validarGavetaFechada();
});

When("abro a aba {string} do chat", (aba) => {
  ChatPage.abrirAba(aba);
});

Then("devo ver esse amigo nos contatos", () => {
  cy.get("@pessoa").then(({ nome }) => ChatPage.validarContato(nome));
});

// ---------- Abrir conversa ----------
When("clico em {string} no perfil dela", (botao) => {
  ChatPage.clicarEmMensagemNoPerfil(botao).its("response.statusCode").as("respostaAbrirConversa");
});

When("abro a conversa com esse amigo pelos contatos", () => {
  ChatPage.abrirAba("Contatos");
  cy.get("@pessoa").then(({ nome }) => ChatPage.abrirContato(nome));
});

Given("que abri a conversa com esse amigo", () => {
  ChatPage.abrirGaveta();
  ChatPage.abrirAba("Contatos");
  cy.get("@pessoa").then(({ nome }) => {
    ChatPage.abrirContato(nome);
    ChatPage.validarConversaAberta(nome);
  });
});

When("abro a conversa com essa pessoa na lista", () => {
  cy.get("@pessoa").then(({ nome }) => ChatPage.abrirConversaDaLista(nome));
});

Then("a conversa com essa pessoa deve abrir", () => {
  cy.get("@respostaAbrirConversa").should("eq", 201);
  ChatPage.esperarConversaAberta();
  cy.get("@pessoa").then(({ nome }) => ChatPage.validarConversaAberta(nome));
});

Then("devo ver o aviso {string} no chat", (mensagem) => {
  cy.get("@respostaAbrirConversa").should("eq", 403);
  ChatPage.validarErroAoAbrirConversa(mensagem);
});

Then("devo ver a conversa com essa pessoa com a prévia {string}", (texto) => {
  cy.get("@pessoa").then(({ nome }) => ChatPage.validarPreviaNaLista(nome, texto));
});

// ---------- Mensagens ----------
When("envio a mensagem {string}", (texto) => {
  ChatPage.enviarMensagem(texto);
});

Given("que enviei a mensagem {string}", (texto) => {
  ChatPage.enviarMensagem(texto);
  ChatPage.validarMensagem(texto);
});

Then("devo ver a mensagem {string} na conversa", (texto) => {
  ChatPage.validarMensagem(texto);
  ChatPage.validarCampoVazio();
});

Given("que essa pessoa me enviou a mensagem {string}", (texto) => {
  conversaDaPessoaComigo().then((idConversa) => pessoaEnviaMensagem(PESSOA, idConversa, texto));
});

// Com a conversa aberta no navegador: a resposta tem que aparecer sem recarregar
When("essa pessoa me responde {string}", (texto) => {
  conversaDaPessoaComigo().then((idConversa) => pessoaEnviaMensagem(PESSOA, idConversa, texto));
});

// Confere pelo lado da outra pessoa (API) que a mensagem chegou — na conversa 1:1 ou no grupo aberto
Then("essa pessoa deve receber a mensagem {string}", (texto) => {
  conversaDoCenario()
    .then((idConversa) => pessoaLeMensagens(PESSOA, idConversa))
    .then((mensagens) => {
      expect(mensagens.map((mensagem) => mensagem.content), "mensagens que ela vê").to.include(texto);
    });
});

When("edito a mensagem {string} para {string}", (textoAtual, textoNovo) => {
  ChatPage.editarMensagem(textoAtual, textoNovo);
});

Then("devo ver a mensagem {string} marcada como editada", (texto) => {
  ChatPage.validarMensagemEditada(texto);
});

When("apago a mensagem {string}", (texto) => {
  ChatPage.apagarMensagem(texto);
});

Then("devo ver {string} no lugar da mensagem {string}", (_aviso, texto) => {
  ChatPage.validarMensagemApagada(texto);
});

Then("essa pessoa deve ver a mensagem como apagada", () => {
  conversaDaPessoaComigo()
    .then((idConversa) => pessoaLeMensagens(PESSOA, idConversa))
    .then((mensagens) => {
      const minhas = mensagens.filter((mensagem) => mensagem.type !== "system");
      expect(minhas, "mensagens da conversa").to.have.length(1);
      expect(minhas[0].deleted_at, "apagada").to.be.a("string");
      expect(minhas[0].content, "texto apagado").to.be.oneOf([null, ""]);
    });
});

// ---------- Responder citando ----------
When("respondo a mensagem {string}", (texto) => {
  cy.wrap(texto, { log: false }).as("mensagemCitada");
  ChatPage.responder(texto);
});

Then("devo ver a barra de resposta citando essa pessoa", () => {
  cy.get("@pessoa").then(({ nome }) => cy.get("@mensagemCitada").then((texto) => ChatPage.validarBarraDeResposta(nome, texto)));
});

Then("a mensagem {string} deve citar a mensagem dessa pessoa", (resposta) => {
  cy.get("@pessoa").then(({ nome }) => cy.get("@mensagemCitada").then((texto) => ChatPage.validarCitacao(resposta, nome, texto)));
});

Then("essa pessoa deve receber a resposta {string} citando a mensagem dela", (resposta) => {
  cy.get("@mensagemCitada").then((citada) => {
    conversaDaPessoaComigo()
      .then((idConversa) => pessoaLeMensagens(PESSOA, idConversa))
      .then((mensagens) => {
        const recebida = mensagens.find((mensagem) => mensagem.content === resposta);
        expect(recebida, "resposta recebida").to.exist;
        expect(recebida.reply_to?.content, "mensagem citada").to.eq(citada);
      });
  });
});

// ---------- Reações ----------
When("reajo com {string} à mensagem {string}", (emoji, texto) => {
  ChatPage.reagir(texto, emoji);
});

Then("a mensagem {string} deve mostrar a reação {string}", (texto, reacao) => {
  const [emoji, quantidade] = reacao.split(" ");
  ChatPage.validarReacao(texto, emoji, quantidade);
});

When("tiro a minha reação da mensagem {string}", (texto) => {
  ChatPage.removerReacao(texto);
});

Then("a mensagem {string} não deve ter reações", (texto) => {
  ChatPage.validarSemReacao(texto);
});

// ---------- Silenciar ----------
When("silencio a conversa {string}", (opcao) => {
  ChatPage.silenciar(opcao);
});

When("reativo o som da conversa", () => {
  ChatPage.silenciar("Reativar som");
});

Then("o sino da conversa deve aparecer silenciado", () => {
  ChatPage.validarSinoSilenciado(true);
});

Then("o sino da conversa deve aparecer normal", () => {
  ChatPage.validarSinoSilenciado(false);
});

// ---------- Não lidas ----------
When("recarrego a área logada", () => {
  ChatPage.lerNaoLidasPelaApi().as("naoLidasAntes");
  AppPage.acessarAreaLogada();
});

Then("devo ver o contador de mensagens não lidas", () => {
  cy.get("@naoLidasAntes").should("be.greaterThan", 0);
  ChatPage.validarContadorVisivel();
});

// Não conto com a caixa vazia: o total só precisa cair depois de ler a conversa
Then("o total de mensagens não lidas deve diminuir", () => {
  cy.intercept("POST", "**/api/web/chat/conversations/*/read").as("marcarComoLida");
  cy.get("@pessoa").then(({ nome }) => ChatPage.abrirConversaDaLista(nome));
  cy.wait("@marcarComoLida").its("response.statusCode").should("eq", 200);
  cy.get("@naoLidasAntes").then((antes) => ChatPage.lerNaoLidasPelaApi().should("be.lessThan", antes));
});
