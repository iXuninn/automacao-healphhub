import { When, Then, After } from "@badeball/cypress-cucumber-preprocessor";
import AjudaPage, { PREFIXO_DO_RELATO } from "../pages/AjudaPage";
import AppPage from "../pages/AppPage";

// Relatos enviados no cenário: apagados do banco local no fim (só os "[Automação]" da conta de teste)
let enviouRelato = false;

After(() => {
  if (!enviouRelato) return;
  enviouRelato = false;
  cy.task("bancoApagarRelatosDeTeste", null, { log: false });
});

function lista(tabela) {
  return tabela.raw().flat();
}

When("abro a página de Ajuda e Suporte", () => {
  AppPage.abrirMenuUsuario();
  AppPage.clicarNoMenuUsuario("Ajuda e Suporte");
  AjudaPage.validarTelaAberta();
});

Then("devo ver os atalhos da ajuda:", (tabela) => {
  AjudaPage.validarCartoes(lista(tabela));
});

Then("os termos e políticas devem apontar para páginas que existem:", (tabela) => {
  AjudaPage.validarLinksLegais(lista(tabela));
});

When("volto para o início pela página de ajuda", () => {
  AjudaPage.voltarAoInicio();
});

Then("a página de ajuda deve ser fechada", () => {
  AjudaPage.validarTelaFechada();
});

When("abro o atalho {string} da ajuda", (nome) => {
  AjudaPage.abrirCartao(nome);
});

Then("a janela {string} deve ter as seções:", (nome, tabela) => {
  AjudaPage.validarTitulosDaJanela(nome, lista(tabela));
});

When("fecho a janela {string} pelo X", (nome) => {
  AjudaPage.fecharJanela(nome);
});

When("fecho a janela {string} pelo botão do rodapé", (nome) => {
  AjudaPage.fecharJanela(nome, { peloRodape: true });
});

// ---------- Relatar um problema ----------
When("escrevo um relato do tipo {string} com a mensagem {string}", (tipo, mensagem) => {
  AjudaPage.preencherRelato(tipo, mensagem);
});

When("escrevo um relato do tipo {string} descrevendo o problema", (tipo) => {
  const mensagem = `${PREFIXO_DO_RELATO} Relato de teste automatizado ${Date.now()}: a tela não carregou.`;
  cy.wrap(mensagem, { log: false }).as("mensagemDoRelato");
  cy.wrap(tipo, { log: false }).as("tipoDoRelato");
  AjudaPage.preencherRelato(tipo, mensagem);
});

When("envio o relato", () => {
  AjudaPage.enviarRelato();
});

When("envio o relato válido", () => {
  enviouRelato = true;
  AjudaPage.enviarRelato();
});

Then("o relato deve ser enviado com os meus dados", () => {
  cy.get("@tipoDoRelato").then((tipo) => {
    cy.get("@mensagemDoRelato").then((mensagem) => AjudaPage.validarRelatoEnviado(tipo, mensagem));
  });
});

Then("nenhum relato deve ser enviado", () => {
  cy.get("@relato.all").should("have.length", 0);
});

Then("devo ver o erro do relato {string}", (mensagem) => {
  AjudaPage.validarErroDoRelato(mensagem);
});

When("fecho a confirmação do relato", () => {
  AjudaPage.fecharSucessoDoRelato();
});

Then("o formulário de relato deve estar em branco", () => {
  AjudaPage.validarRelatoEmBranco();
});
