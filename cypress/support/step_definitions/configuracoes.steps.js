import { After, Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import AppPage from "../pages/AppPage";
import ConfiguracoesPage from "../pages/ConfiguracoesPage";
import { entrarComContaNovaViaApi } from "../api/ContaApi";

// Valores da conta antes do cenário (lidos da API): devolvidos no fim, mesmo se o cenário falhar
let visibilidadeOriginal = null;
let idiomaOriginal = null;
let sugestoesPlusOriginal = null;

function atualizarConta(url, body) {
  cy.request({ method: "PUT", url, headers: { Origin: Cypress.config("baseUrl") }, body, log: false });
}

function guardarValoresOriginais() {
  return cy.request({ url: "/api/web/users/me", log: false }).its("body.user");
}

After({ tags: "@configuracoes" }, () => {
  if (visibilidadeOriginal === null && idiomaOriginal === null && sugestoesPlusOriginal === null) return;
  const visibilidade = visibilidadeOriginal;
  const idioma = idiomaOriginal;
  const plus = sugestoesPlusOriginal;
  visibilidadeOriginal = null;
  idiomaOriginal = null;
  sugestoesPlusOriginal = null;
  guardarValoresOriginais().then((user) => {
    const dados = { name: user.name, email: user.email };
    if (visibilidade && user.profile_visibility !== visibilidade) {
      atualizarConta("/api/web/users/me", { ...dados, profileVisibility: visibilidade });
    }
    if (idioma && user.language_preference !== idioma) {
      atualizarConta("/api/web/users/me", { ...dados, languagePreference: idioma });
    }
    if (plus !== null && (user.plus_nudges_enabled !== 0) !== plus) {
      atualizarConta("/api/web/users/me/plus-nudges", { enabled: plus });
    }
  });
});

// Nunca digita a senha real da conta nos cenários de validação de senha/exclusão
function garantirQueNaoEhASenhaReal(senha) {
  if (!senha) return;
  cy.env(["USUARIO_SENHA"], { log: false }).then(({ USUARIO_SENHA }) => {
    if (senha === USUARIO_SENHA) {
      throw new Error("Este cenário não pode usar a senha real da conta de teste.");
    }
  });
}

When("abro as configurações", () => {
  AppPage.abrirMenuUsuario();
  AppPage.clicarNoMenuUsuario("Configurações e privacidade");
});

Then("devo ver as configurações gerais da minha conta", () => {
  cy.get("@emailUsuario").then((email) => ConfiguracoesPage.validarTelaAberta(email));
});

When("abro a seção {string}", (secao) => {
  ConfiguracoesPage.abrirSecao(secao);
});

Then("devo ver a seção {string}", (secao) => {
  ConfiguracoesPage.validarSecaoAberta(secao);
});

// ---------- Senha (só validações da tela: a senha da conta nunca é trocada) ----------
When("abro a alteração de senha", () => {
  ConfiguracoesPage.abrirAlteracaoDeSenha();
});

When(
  "preencho a senha atual {string}, a nova senha {string} e a confirmação {string}",
  (atual, nova, confirmacao) => {
    garantirQueNaoEhASenhaReal(atual);
    ConfiguracoesPage.preencherAlteracaoDeSenha({ atual, nova, confirmacao });
  }
);

When("clico em salvar nova senha", () => {
  ConfiguracoesPage.clicarSalvarSenha();
});

Then("devo ver o erro {string} na alteração de senha", (mensagem) => {
  ConfiguracoesPage.validarErroSenha(mensagem);
});

Then("devo ver o status da verificação em duas etapas", () => {
  ConfiguracoesPage.validarStatusDoisFatoresCarregado();
});

// ---------- Idioma / Privacidade ----------
Then("o idioma selecionado deve ser {string}", (valor) => {
  ConfiguracoesPage.validarIdiomaSelecionado(valor);
});

Then("devo ver as opções de visibilidade do perfil:", (tabela) => {
  ConfiguracoesPage.validarOpcoesVisibilidadePerfil(tabela.raw().map(([opcao]) => opcao));
});

When("mudo a visibilidade do perfil para {string}", (opcao) => {
  // Guarda a original (valor da API) para o After devolver
  cy.request({ url: "/api/web/users/me", log: false }).then(({ body: { user } }) => {
    visibilidadeOriginal = user.profile_visibility || "everyone";
  });
  ConfiguracoesPage.escolherVisibilidadePerfil(opcao);
});

Then("a visibilidade do perfil deve ser {string}", (opcao) => {
  ConfiguracoesPage.validarVisibilidadeSelecionada(opcao);
});

When("reabro as configurações", () => {
  AppPage.lerUsuarioSalvo().then((usuario) => AppPage.acessarAreaLogada(usuario));
  AppPage.abrirMenuUsuario();
  AppPage.clicarNoMenuUsuario("Configurações e privacidade");
});

// ---------- Idioma da conta ----------
When("mudo o idioma da conta para {string}", (valor) => {
  if (idiomaOriginal === null) {
    guardarValoresOriginais().then((user) => {
      idiomaOriginal = user.language_preference || "pt";
    });
  }
  ConfiguracoesPage.escolherIdioma(valor);
});

Then("o título da seção de idioma deve ser {string}", (texto) => {
  ConfiguracoesPage.validarTituloDoIdioma(texto);
});

// ---------- Sugestões do Plus ----------
When("alterno as sugestões do Plus", () => {
  if (sugestoesPlusOriginal === null) {
    guardarValoresOriginais().then((user) => {
      sugestoesPlusOriginal = user.plus_nudges_enabled !== 0;
    });
  }
  ConfiguracoesPage.lerSugestoesPlus().as("sugestoesPlusAntes");
  ConfiguracoesPage.alternarSugestoesPlus();
});

Then("as sugestões do Plus devem ficar invertidas", () => {
  cy.get("@sugestoesPlusAntes").then((antes) => ConfiguracoesPage.validarSugestoesPlus(!antes));
});

Then("as sugestões do Plus devem voltar ao estado inicial", () => {
  cy.get("@sugestoesPlusAntes").then((antes) => ConfiguracoesPage.validarSugestoesPlus(antes));
});

When("alterno as sugestões do Plus de novo", () => {
  ConfiguracoesPage.alternarSugestoesPlus();
});

// ---------- Exportar meus dados ----------
When("exporto meus dados", () => {
  ConfiguracoesPage.exportarDados();
});

Then("devo receber o arquivo com os dados da minha conta", () => {
  cy.get("@emailUsuario").then((email) => ConfiguracoesPage.validarArquivoExportado(email));
});

// ---------- Tela e Acessibilidade ----------
When("escolho o tamanho de fonte {string}", (tamanho) => {
  ConfiguracoesPage.escolherTamanhoDaFonte(tamanho);
});

Then("o tamanho de fonte {string} deve estar aplicado", (tamanho) => {
  ConfiguracoesPage.validarTamanhoDaFonte(tamanho);
});

When("escolho o modo de daltonismo {string}", (modo) => {
  ConfiguracoesPage.escolherModoDaltonismo(modo);
});

Then("devo ver o alerta {string}", (texto) => {
  ConfiguracoesPage.validarAlerta(texto);
});

// ---------- Confirmação de email (conta nova, criada pela API) ----------
// A conta de teste já tem o email confirmado: estes cenários usam uma conta descartável.
// Localmente não há SMTP, então o "envio" do código só aparece no log do servidor.
Given("que estou logado com uma conta nova sem email confirmado", () => {
  entrarComContaNovaViaApi().then(({ email, usuario }) => {
    cy.wrap(email, { log: false }).as("emailUsuario");
    AppPage.acessarAreaLogada(JSON.stringify(usuario));
  });
});

Then("devo ver o aviso de email não confirmado", () => {
  ConfiguracoesPage.validarAvisoEmailNaoConfirmado();
});

When("peço para reenviar o código de confirmação", () => {
  ConfiguracoesPage.reenviarCodigoEmail();
});

Then("devo ver que o código foi enviado", () => {
  ConfiguracoesPage.validarCodigoEnviado();
});

When("confirmo o email com o código {string}", (codigo) => {
  ConfiguracoesPage.confirmarEmailComCodigo(codigo);
});

When("confirmo o email sem informar o código", () => {
  ConfiguracoesPage.confirmarEmailComCodigo("");
});

Then("devo ver o erro {string} na confirmação de email", (mensagem) => {
  ConfiguracoesPage.validarErroConfirmacaoEmail(mensagem);
});

Then("o código não deve ser enviado para confirmação", () => {
  ConfiguracoesPage.validarConfirmacaoNaoEnviada();
});

// ---------- Excluir conta (só validações: a exclusão é bloqueada na rede) ----------
When("abro a exclusão de conta", () => {
  ConfiguracoesPage.abrirExclusaoDeConta();
});

When("preencho a senha {string} e a confirmação {string} para excluir a conta", (senha, confirmacao) => {
  garantirQueNaoEhASenhaReal(senha);
  ConfiguracoesPage.preencherExclusaoDeConta({ senha, confirmacao });
});

When("clico em excluir definitivamente", () => {
  ConfiguracoesPage.clicarExcluirDefinitivamente();
});

Then("devo ver o erro {string} na exclusão de conta", (mensagem) => {
  ConfiguracoesPage.validarErroExclusao(mensagem);
});
