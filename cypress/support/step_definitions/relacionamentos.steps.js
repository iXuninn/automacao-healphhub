import { Before, After, Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import AppPage from "../pages/AppPage";
import FeedPage from "../pages/FeedPage";
import PerfilPublicoPage from "../pages/PerfilPublicoPage";
import { criarPublicacao, excluirPublicacao } from "../api/FeedApi";
import {
  PESSOA as CHAVE,
  idDaContaDeTeste,
  pessoaPedeAmizade,
  pessoaAceitaAmizade,
  pessoaMudaVisibilidade,
  pessoaPublica,
} from "../api/PessoaApi";

// A outra pessoa (conta descartável) é criada e apagada pelos passos de pessoas.steps.js:
// amizade, bloqueio e denúncia nunca atingem contas reais. Aqui só apago as minhas publicações.
let publicacoesDoCenario = [];

Before({ tags: "@relacionamentos" }, () => {
  publicacoesDoCenario = [];
});

After({ tags: "@relacionamentos" }, () => {
  publicacoesDoCenario.forEach((id) => excluirPublicacao(id));
});

// ---------- Perfil da outra pessoa ----------
When("abro o perfil dessa pessoa", () => {
  cy.get("@pessoa").then(({ usuario }) => PerfilPublicoPage.abrir(usuario));
});

Then("devo ver o nome e a bio dessa pessoa", () => {
  cy.get("@pessoa").then(({ nome, bio }) => PerfilPublicoPage.validarPessoa(nome, bio));
});

When("abro a aba {string} do perfil dela", (aba) => {
  PerfilPublicoPage.abrirAba(aba);
});

Then("devo ver o conteúdo da aba {string} do perfil dela", (aba) => {
  PerfilPublicoPage.validarAbaAberta(aba);
});

// ---------- Amizade ----------
Then("o botão de amizade deve mostrar {string}", (situacao) => {
  PerfilPublicoPage.validarBotaoAmizade(situacao);
});

When("envio um pedido de amizade para ela", () => {
  PerfilPublicoPage.adicionarAmigo();
});

When("cancelo o pedido de amizade", () => {
  PerfilPublicoPage.cancelarPedido();
});

When("essa pessoa aceita o meu pedido", () => {
  idDaContaDeTeste().then((meuId) => pessoaAceitaAmizade(CHAVE, meuId));
});

Given("que essa pessoa me enviou um pedido de amizade", () => {
  idDaContaDeTeste().then((meuId) => pessoaPedeAmizade(CHAVE, meuId));
});

When("aceito o pedido de amizade dela", () => {
  PerfilPublicoPage.aceitarPedido();
});

When("recuso o pedido de amizade dela", () => {
  PerfilPublicoPage.recusarPedido();
});

When("desfaço a amizade com ela", () => {
  PerfilPublicoPage.clicarEmAmigos();
  AppPage.confirmarDialogo();
  PerfilPublicoPage.esperarAmizadeDesfeita();
});

// A aba Amigos é carregada ao abrir o perfil: reabre para ver a amizade nova
Then("devo aparecer na lista de amigos dela", () => {
  cy.get("@pessoa").then(({ usuario }) => PerfilPublicoPage.abrir(usuario));
  cy.window({ log: false }).then((win) => {
    const { name } = JSON.parse(win.localStorage.getItem("healphhub_user"));
    PerfilPublicoPage.abrirAba("Amigos");
    PerfilPublicoPage.validarAmigoNaLista(name);
  });
});

// ---------- Perfil restrito ----------
const VISIBILIDADES = { privado: "private", "só para amigos": "friends" };

Given("que essa pessoa deixou o perfil {string}", (descricao) => {
  cy.get("@pessoa").then((pessoa) => pessoaMudaVisibilidade(CHAVE, pessoa, VISIBILIDADES[descricao]));
});

Then("devo ver o aviso de perfil restrito {string}", (mensagem) => {
  cy.get("@pessoa").then(({ nome, bio }) => PerfilPublicoPage.validarPerfilRestrito(mensagem, nome, bio));
});

// ---------- Denunciar / bloquear ----------
When("denuncio o perfil dela como {string}", (motivo) => {
  PerfilPublicoPage.abrirDenuncia();
  PerfilPublicoPage.preencherDenuncia(motivo, "[Automação] Denúncia feita pelos testes automatizados.");
  PerfilPublicoPage.enviarDenuncia().then(({ pedido, resposta }) => {
    cy.wrap(resposta.id, { log: false }).as("protocolo");
    cy.get("@pessoa").then(({ id }) => {
      expect(pedido.target_type, "tipo denunciado").to.eq("user");
      expect(pedido.target_id, "perfil denunciado").to.eq(id);
    });
  });
});

Then("devo ver o protocolo da denúncia", () => {
  PerfilPublicoPage.validarDenunciaFechada();
  cy.get("@protocolo").then((id) => {
    AppPage.validarAviso(`Denúncia nº ${id} recebida. Avisaremos a decisão em Denúncias e decisões.`);
  });
});

When("bloqueio essa pessoa", () => {
  PerfilPublicoPage.bloquear();
  AppPage.confirmarDialogo();
  PerfilPublicoPage.esperarBloqueio();
});

Then("devo ver o aviso de que ela foi bloqueada", () => {
  cy.get("@pessoa").then(({ nome }) => AppPage.validarAviso(`${nome} bloqueado.`));
});

Then("ela deve estar na minha lista de bloqueados", () => {
  cy.get("@pessoa").then(({ id }) => {
    cy.request({ url: "/api/web/friends/blocked", log: false })
      .its("body.blocked")
      .then((lista) => expect(lista.map((pessoa) => pessoa.id), "bloqueados").to.include(id));
  });
});

// ---------- Cartão ao passar o mouse ----------
// Eu e a outra pessoa publicamos com a mesma hashtag: o feed da hashtag mostra as duas
Given("que eu e essa pessoa publicamos com a mesma hashtag", () => {
  const tag = `automacao${Date.now()}`;
  cy.wrap(tag, { log: false }).as("hashtag");
  pessoaPublica(CHAVE, `[Automação] Publicação da outra pessoa #${tag}`).then((id) => cy.wrap(id, { log: false }).as("publicacaoDela"));
  criarPublicacao(`[Automação] Minha publicação #${tag}`).then((id) => {
    publicacoesDoCenario.push(id);
    cy.wrap(id, { log: false }).as("minhaPublicacao");
  });
  AppPage.acessarAreaLogada();
});

When("abro o feed dessa hashtag", () => {
  cy.get("@hashtag").then((tag) => cy.get("@minhaPublicacao").then((id) => FeedPage.abrirHashtag(id, tag)));
});

When("passo o mouse sobre o nome dela na publicação", () => {
  cy.get("@pessoa").then(({ id }) => cy.get("@publicacaoDela").then((post) => PerfilPublicoPage.passarMouseNoNome(id, post)));
});

Then("devo ver o cartão dela com os botões de amizade e mensagem", () => {
  cy.get("@pessoa").then(({ nome }) => PerfilPublicoPage.validarCartao(nome));
});

When("clico no nome dela no cartão", () => {
  cy.get("@pessoa").then(({ nome }) => PerfilPublicoPage.clicarNoNomeDoCartao(nome));
});
