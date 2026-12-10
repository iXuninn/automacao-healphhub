import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import LoginPage from "../pages/LoginPage";
import CadastroPage from "../pages/CadastroPage";

const ETAPAS = { 1: "Conta", 2: "Dados pessoais", 3: "Profissional", 4: "Formação", 5: "Competências", 6: "Fotos" };

function preencherContaValida() {
  cy.fixture("cadastro").then(({ conta }) => {
    CadastroPage.preencherConta({ ...conta, confirmacao: conta.senha });
  });
}

function preencherDadosPessoaisValidos() {
  cy.fixture("cadastro").then(({ dadosPessoais }) => {
    CadastroPage.preencherDadosPessoais(dadosPessoais);
  });
}

// Percorre o assistente com dados válidos até a etapa desejada
function irParaEtapa(alvo) {
  const acoes = {
    1: preencherContaValida,
    2: preencherDadosPessoaisValidos,
    3: () => CadastroPage.selecionarPrimeiraProfissao(),
    4: () => {},
    5: () => {},
  };
  for (let etapa = 1; etapa < alvo; etapa++) {
    CadastroPage.validarEtapa(etapa, ETAPAS[etapa]);
    acoes[etapa]();
    CadastroPage.avancar();
  }
  CadastroPage.validarEtapa(alvo, ETAPAS[alvo]);
}

When("clico em {string}", (texto) => {
  if (texto === "Criar conta") LoginPage.clicarCriarConta();
  else cy.contains(texto).click();
});

Then("o formulário de cadastro não deve ser aberto", () => {
  CadastroPage.validarCadastroNaoAberto();
});

Then("devo ver o formulário de cadastro na etapa {int} {string}", (numero, nome) => {
  CadastroPage.validarTelaCadastro();
  CadastroPage.validarEtapa(numero, nome);
});

Given("que estou na etapa {int} {string}", (numero, nome) => {
  expect(ETAPAS[numero], "nome da etapa").to.eq(nome);
  irParaEtapa(numero);
});

Then(/^devo (?:estar|permanecer) na etapa (\d+) "([^"]*)"$/, (numero, nome) => {
  CadastroPage.validarEtapa(Number(numero), nome);
});

When("clico em avançar", () => {
  CadastroPage.avancar();
});

When("clico em voltar", () => {
  CadastroPage.voltar();
});

// ---------- Etapa 1 ----------
When(
  "preencho a etapa Conta com nome {string}, email {string}, senha {string} e confirmação {string}",
  (nome, email, senha, confirmacao) => {
    CadastroPage.preencherConta({ nome, email, senha, confirmacao });
  }
);

When("preencho a etapa Conta com dados válidos", () => {
  preencherContaValida();
});

// ---------- Etapa 2 ----------
When(
  "preencho a etapa Dados pessoais com telefone {string}, nascimento {string}, cidade {string} e CPF {string}",
  (telefone, nascimento, cidade, cpf) => {
    CadastroPage.preencherDadosPessoais({ telefone, nascimento, cidade, cpf });
  }
);

When("preencho a etapa Dados pessoais com dados válidos", () => {
  preencherDadosPessoaisValidos();
});

When("digito o telefone {string}", (telefone) => {
  CadastroPage.digitarTelefone(telefone);
});

When("digito o CPF {string}", (cpf) => {
  CadastroPage.digitarCpf(cpf);
});

Then("o telefone deve ser exibido como {string}", (esperado) => {
  CadastroPage.validarMascaraTelefone(esperado);
});

Then("o CPF deve ser exibido como {string}", (esperado) => {
  CadastroPage.validarMascaraCpf(esperado);
});

// ---------- Etapa 3 ----------
When("seleciono uma profissão", () => {
  CadastroPage.selecionarPrimeiraProfissao();
});

When("informo o número de registro {string}", (numero) => {
  CadastroPage.preencherNumeroRegistro(numero);
});

Then("o número de registro deve ser exibido como {string}", (esperado) => {
  CadastroPage.validarNumeroRegistro(esperado);
});

// ---------- Etapa 5 ----------
When("adiciono a competência {string}", (competencia) => {
  CadastroPage.adicionarCompetencia(competencia);
});

Then("a competência {string} deve ser exibida", (competencia) => {
  CadastroPage.validarCompetenciaAdicionada(competencia);
});

// ---------- Etapa 6 ----------
Then("o botão {string} deve estar desabilitado", () => {
  CadastroPage.validarBotaoCriarContaDesabilitado();
});

Then("o botão {string} deve estar habilitado", () => {
  CadastroPage.validarBotaoCriarContaHabilitado();
});

When("aceito os Termos de Uso e a Política de Privacidade", () => {
  CadastroPage.aceitarTermos();
});
