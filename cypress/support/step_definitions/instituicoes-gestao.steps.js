import { After, Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import AppPage from "../pages/AppPage";
import InstituicoesPage from "../pages/InstituicoesPage";
import ConfiguracoesInstituicaoPage from "../pages/ConfiguracoesInstituicaoPage";
import { idDaContaDeTeste } from "../api/PessoaApi";
import {
  PAPEL,
  convidarRecrutadora,
  entrarNaEquipeDaRecrutadora,
  equipeDaInstituicao,
  recrutadora,
  recrutadoraCom2FA,
  recrutadoraCriaInstituicao,
  recrutadoraEntraNaMinhaEquipe,
} from "../api/VagasApi";

// Configurações e equipe de uma página institucional. A "outra pessoa" é a recrutadora (conta
// descartável da feature, ver cypress/support/api/VagasApi.js); a limpeza das instituições roda nos
// hooks de instituicoes.steps.js.
const SEM_LOG = { log: false };

// A 2FA da recrutadora (marcada pelo banco só para virar administradora/dona) é desligada no fim do cenário
let recrutadoraCom2FALigada = false;

After({ tags: "@instituicoes" }, () => {
  if (!recrutadoraCom2FALigada) return;
  recrutadoraCom2FA(false);
  cy.then(() => {
    recrutadoraCom2FALigada = false;
  });
});

function nomeDaOutraPessoa() {
  return cy.get("@pessoa", SEM_LOG).its("nome", SEM_LOG);
}

// ---------- Preparação ----------
Given("que existe outra pessoa na plataforma", () => {
  recrutadora().then((pessoa) => cy.wrap(pessoa, SEM_LOG).as("pessoa"));
});

Given("que existe a instituição {string} com a URL personalizada {string}", (nome, url) => {
  recrutadoraCriaInstituicao(nome, { url });
});

Given("que convidei a outra pessoa para a equipe como {string}", (papel) => {
  cy.get("@minhaInstituicao", SEM_LOG).then((instituicao) => convidarRecrutadora(instituicao, papel));
});

Given("que a outra pessoa entrou na equipe da minha instituição como {string}", (papel) => {
  if (PAPEL[papel] === "admin") recrutadoraCom2FALigada = true;
  cy.get("@minhaInstituicao", SEM_LOG).then((instituicao) => recrutadoraEntraNaMinhaEquipe(instituicao, papel));
});

Given("que entrei como {string} na equipe da instituição {string} de outra pessoa", (papel, nome) => {
  recrutadoraCriaInstituicao(nome).then((instituicao) =>
    idDaContaDeTeste().then((idDaConta) => entrarNaEquipeDaRecrutadora(instituicao, papel, idDaConta))
  );
});

// ---------- Abrir ----------
When("abro as configurações da instituição", () => {
  ConfiguracoesInstituicaoPage.abrir();
});

When("abro as configurações da minha instituição {string}", (nome) => {
  InstituicoesPage.abrirTela();
  InstituicoesPage.abrirPagina(nome);
  ConfiguracoesInstituicaoPage.abrir();
});

// ---------- Perfil ----------
When("mudo o nome da instituição para {string}", (nome) => {
  ConfiguracoesInstituicaoPage.preencherPerfil({ nome });
  ConfiguracoesInstituicaoPage.salvarPerfil().its("response.statusCode").should("eq", 200);
});

When("mudo o nome da instituição verificada para {string}", (nome) => {
  ConfiguracoesInstituicaoPage.preencherPerfil({ nome });
  // A primeira tentativa é recusada (409) até eu confirmar que a página perde o selo
  ConfiguracoesInstituicaoPage.salvarPerfil().its("response.statusCode").should("eq", 409);
});

When("tento salvar o perfil da instituição com:", (tabela) => {
  ConfiguracoesInstituicaoPage.preencherPerfil(tabela.rowsHash());
  ConfiguracoesInstituicaoPage.salvarPerfilSemEnviar();
});

Then("devo ver o erro do perfil {string}", (texto) => {
  ConfiguracoesInstituicaoPage.validarErroPerfil(texto);
});

Then("nada deve ter sido salvo na instituição", () => {
  ConfiguracoesInstituicaoPage.validarNadaEnviado();
});

Then("o nome da página deve ser {string}", (nome) => {
  cy.get("#institutionName").should("contain.text", nome);
});

Then("devo ver o pedido de confirmação {string}", (texto) => {
  cy.contains(texto).should("be.visible");
});

When("confirmo que quero salvar mesmo assim", () => {
  cy.intercept({ method: "PUT", pathname: /\/api\/web\/institutions\/\d+$/ }).as("salvarConfirmado");
  AppPage.confirmarDialogo();
  cy.wait("@salvarConfirmado").its("response.statusCode").should("eq", 200);
});

Then(/^a página (não )?deve ter o selo de verificada$/, (nao) => {
  InstituicoesPage.validarSelo(!nao);
});

// ---------- URL personalizada ----------
When("mudo a URL personalizada para {string}", (url) => {
  ConfiguracoesInstituicaoPage.mudarUrl(url);
  ConfiguracoesInstituicaoPage.salvarUrl().its("response.statusCode").should("eq", 200);
});

When("tento mudar a URL personalizada para {string}", (url) => {
  ConfiguracoesInstituicaoPage.mudarUrl(url);
  ConfiguracoesInstituicaoPage.salvarUrlSemEnviar();
});

When("tento mudar a URL personalizada para {string}, já usada", (url) => {
  ConfiguracoesInstituicaoPage.mudarUrl(url);
  ConfiguracoesInstituicaoPage.salvarUrl().its("response.statusCode").should("eq", 409);
});

Then("devo ver o erro da URL {string}", (texto) => {
  ConfiguracoesInstituicaoPage.validarErroUrl(texto);
});

Then("o endereço do navegador deve ser {string}", (caminho) => {
  InstituicoesPage.validarEndereco(caminho);
});

When("abro o endereço {string}", (caminho) => {
  cy.get("@minhaInstituicao", SEM_LOG).then(({ name }) => InstituicoesPage.abrirPeloEndereco(caminho, name));
});

// ---------- Equipe ----------
When("convido a outra pessoa para a equipe como {string}", (papel) => {
  nomeDaOutraPessoa().then((nome) =>
    ConfiguracoesInstituicaoPage.convidar(nome, papel).its("response.statusCode").should("eq", 200)
  );
});

Then("devo ver o convite pendente da outra pessoa como {string}", (papel) => {
  nomeDaOutraPessoa().then((nome) => ConfiguracoesInstituicaoPage.validarConvitePendente(nome, papel));
});

When("cancelo o convite da outra pessoa", () => {
  nomeDaOutraPessoa().then((nome) =>
    ConfiguracoesInstituicaoPage.cancelarConvite(nome).its("response.statusCode").should("eq", 200)
  );
});

Then("não devo ver convite pendente da outra pessoa", () => {
  nomeDaOutraPessoa().then((nome) => ConfiguracoesInstituicaoPage.validarSemConvitePendente(nome));
});

Then("devo ver a outra pessoa na equipe como {string}", (papel) => {
  nomeDaOutraPessoa().then((nome) => ConfiguracoesInstituicaoPage.validarMembro(nome, papel));
});

Then("devo me ver na equipe como {string}", (papel) => {
  ConfiguracoesInstituicaoPage.validarMembro("(você)", papel);
});

When("mudo o papel da outra pessoa para {string}", (papel) => {
  nomeDaOutraPessoa().then((nome) =>
    ConfiguracoesInstituicaoPage.mudarPapel(nome, papel).its("response.statusCode").should("eq", 200)
  );
});

When("tento mudar o papel da outra pessoa para {string}", (papel) => {
  nomeDaOutraPessoa().then((nome) =>
    ConfiguracoesInstituicaoPage.mudarPapel(nome, papel).its("response.statusCode").should("eq", 403)
  );
});

Then("o papel da outra pessoa deve ser {string} na plataforma", (papel) => {
  cy.get("@minhaInstituicao", SEM_LOG).then((instituicao) =>
    cy.get("@pessoa", SEM_LOG).then((pessoa) =>
      equipeDaInstituicao(instituicao.id).then(({ members }) => {
        expect(members.find((membro) => membro.id === pessoa.id)?.role, "papel da outra pessoa").to.eq(PAPEL[papel]);
      })
    )
  );
});

When("removo a outra pessoa da equipe", () => {
  nomeDaOutraPessoa().then((nome) =>
    ConfiguracoesInstituicaoPage.remover(nome).its("response.statusCode").should("eq", 200)
  );
});

Then("a outra pessoa não deve estar na equipe", () => {
  nomeDaOutraPessoa().then((nome) => ConfiguracoesInstituicaoPage.validarForaDaEquipe(nome));
});

When("transfiro a propriedade da página para a outra pessoa", () => {
  nomeDaOutraPessoa().then((nome) =>
    ConfiguracoesInstituicaoPage.transferirPropriedade(nome).its("response.statusCode").should("eq", 200)
  );
});

Then("devo ver o aviso de que a outra pessoa agora é proprietária", () => {
  nomeDaOutraPessoa().then((nome) => AppPage.validarAviso(`${nome} agora é proprietário da página.`));
});

Then("não devo ver a opção de sair da equipe", () => {
  ConfiguracoesInstituicaoPage.validarSemSairDaEquipe();
});

Then("devo ver só a equipe nas configurações", () => {
  ConfiguracoesInstituicaoPage.validarSoEquipe();
});

When("saio da equipe da instituição", () => {
  ConfiguracoesInstituicaoPage.sairDaEquipe().its("response.statusCode").should("eq", 200);
});

// ---------- Histórico ----------
When("abro o histórico da página", () => {
  ConfiguracoesInstituicaoPage.abrirHistorico();
});

Then("o histórico deve mostrar {string}", (texto) => {
  ConfiguracoesInstituicaoPage.validarNoHistorico(texto);
});

// "{pessoa}" no texto vira o nome da outra pessoa
Then("o histórico deve mostrar sobre a outra pessoa {string}", (texto) => {
  nomeDaOutraPessoa().then((nome) => ConfiguracoesInstituicaoPage.validarNoHistorico(texto.replace("{pessoa}", nome)));
});

// ---------- Funcionários ----------
When("adiciono o funcionário {string} sem vincular perfil", (nome) => {
  ConfiguracoesInstituicaoPage.adicionarFuncionarioSemPerfil(nome).its("response.statusCode").should("be.oneOf", [200, 201]);
});

Then("devo ver o funcionário {string}", (nome) => {
  ConfiguracoesInstituicaoPage.validarFuncionario(nome);
});

When("removo o funcionário {string}", (nome) => {
  ConfiguracoesInstituicaoPage.removerFuncionario(nome).its("response.statusCode").should("eq", 200);
});

Then("a lista de funcionários deve estar vazia", () => {
  ConfiguracoesInstituicaoPage.validarSemFuncionarios();
});
