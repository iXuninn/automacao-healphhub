import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import BuscaPage from "../pages/BuscaPage";
import { criarPessoaViaApi, criarPessoasComMarcador } from "../api/ContaApi";
import { comoOutraPessoa } from "../sessao";

const CHAVE_PESSOA = "pessoaDaBusca";

// A pessoa é criada uma vez por execução (via API) e reaproveitada pelos próximos cenários.
// Precisa vir ANTES do login: o cadastro pela API troca os cookies do navegador.
Given("que existe outra pessoa cadastrada no HealphHub", () => {
  cy.task("obterDado", CHAVE_PESSOA, { log: false }).then((pessoa) => {
    if (pessoa) return cy.wrap(pessoa, { log: false }).as("pessoa");
    return criarPessoaViaApi().then((nova) => {
      cy.task("guardarDado", { chave: CHAVE_PESSOA, valor: nova }, { log: false });
      cy.wrap(nova, { log: false }).as("pessoa");
    });
  });
});

// 7 pessoas com o mesmo marcador: a busca mostra 6 e oferece "Carregar mais"
Given("que existem {int} pessoas com o mesmo sobrenome no HealphHub", (quantidade) => {
  const chave = `pessoasLote${quantidade}`;
  cy.task("obterDado", chave, { log: false }).then((marcador) => {
    if (marcador) return cy.wrap(marcador, { log: false }).as("marcador");
    const novo = `Lote${Date.now().toString(36).replace(/\d/g, (d) => "abcdefghij"[d])}`;
    // Já logado: cadastrar pela API troca os cookies, então a sessão é devolvida no final
    comoOutraPessoa(() => criarPessoasComMarcador(quantidade, novo));
    cy.task("guardarDado", { chave, valor: novo }, { log: false });
    return cy.wrap(novo, { log: false }).as("marcador");
  });
});

When("busco por esse sobrenome", () => {
  cy.get("@marcador").then((marcador) => BuscaPage.buscar(marcador));
});

Then("devo ver {int} pessoas na busca", (quantidade) => {
  BuscaPage.validarQuantidadeResultados("Pessoas", quantidade);
});

When("carrego mais pessoas na busca", () => {
  BuscaPage.carregarMais("Pessoas");
});

Then("não deve haver mais pessoas para carregar", () => {
  BuscaPage.validarSemCarregarMais("Pessoas");
});

When("busco pelo nome dessa pessoa", () => {
  cy.get("@pessoa").then(({ nome }) => BuscaPage.buscar(nome));
});

When("busco por {string}", (texto) => {
  BuscaPage.buscar(texto);
});

Then("devo ver essa pessoa na seção {string} da busca", (secao) => {
  cy.get("@pessoa").then(({ nome }) => BuscaPage.validarResultado(secao, nome));
});

When("abro o resultado dessa pessoa", () => {
  cy.get("@pessoa").then(({ nome }) => BuscaPage.abrirResultado(nome));
});

Then("devo ver o perfil público dessa pessoa", () => {
  cy.get("@pessoa").then(({ nome }) => BuscaPage.validarPerfilPublico(nome));
});

Then("devo ver a mensagem de busca sem resultados", () => {
  BuscaPage.validarSemResultados();
});

Then("os resultados da busca não devem aparecer", () => {
  BuscaPage.validarResultadosFechados();
});

Then("nenhuma busca deve ser feita", () => {
  BuscaPage.validarQueNaoBuscou();
});

Then("os resultados da busca devem aparecer", () => {
  BuscaPage.validarResultadosAbertos();
});

When("aperto Esc na busca", () => {
  BuscaPage.apertarEsc();
});

When("clico fora da busca", () => {
  BuscaPage.clicarFora();
});
