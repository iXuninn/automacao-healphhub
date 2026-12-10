import { Before, After, Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import AppPage from "../pages/AppPage";
import BibliotecaPage, { trabalhosDeExemplo } from "../pages/BibliotecaPage";

const PREFIXO = "[Automação]";
const ORIGEM = () => ({ Origin: Cypress.config("baseUrl") });

function euMesmo() {
  return cy.window({ log: false }).then((win) => JSON.parse(win.localStorage.getItem("healphhub_user")));
}

Before({ tags: "@biblioteca" }, () => {
  BibliotecaPage.esquecerSimulacao();
});

// O envio de verdade não passa no ambiente local (sem S3), mas se um dia passar, nada fica para trás
After({ tags: "@biblioteca" }, () => {
  euMesmo().then((eu) => {
    cy.request({ url: "/api/web/library-submissions", log: false })
      .its("body.submissions")
      .then((trabalhos) => {
        trabalhos
          .filter((trabalho) => trabalho.user_id === eu.id && (trabalho.title || "").startsWith(PREFIXO))
          .forEach((trabalho) =>
            cy.request({ method: "DELETE", url: `/api/web/library-submissions/${trabalho.id}`, headers: ORIGEM(), log: false })
          );
      });
  });
});

// ---------- Lista ----------
Given("que a biblioteca tem trabalhos de exemplo", () => {
  euMesmo().then((eu) => BibliotecaPage.simularLista(trabalhosDeExemplo(eu)));
});

Given("que a biblioteca tem trabalhos de exemplo de outras pessoas", () => {
  euMesmo().then((eu) => BibliotecaPage.simularLista(trabalhosDeExemplo(eu).filter((trabalho) => trabalho.user_id !== eu.id)));
});

Given("que a biblioteca está vazia", () => {
  BibliotecaPage.simularLista([]);
});

Given("que a biblioteca está fora do ar", () => {
  BibliotecaPage.simularFalhaAoCarregar();
});

// O site busca a lista assim que a página carrega (antes de abrir a aba). Por isso a página é
// recarregada depois de preparar a lista (simulada ou real) e só então a aba é aberta.
When("abro a Biblioteca", () => {
  cy.then(() => {
    if (!BibliotecaPage.simulado) BibliotecaPage.prepararListaReal();
  });
  cy.reload();
  BibliotecaPage.esperarCarregamento();
  AppPage.navegarPara("Biblioteca");
});

Then("devo ver a Biblioteca com as seções Todos, Estudos de caso, Trabalhos acadêmicos e Meus envios", () => {
  BibliotecaPage.validarTela();
});

When("abro a seção {string} da Biblioteca", (secao) => {
  BibliotecaPage.abrirSecao(secao);
});

Then("devo ver a seção {string} ativa", (secao) => {
  BibliotecaPage.validarSecaoAtiva(secao);
});

Then("devo ver só os trabalhos:", (tabela) => {
  BibliotecaPage.validarTitulosVisiveis(tabela.raw().flat());
});

Then("as seções devem mostrar as quantidades:", (tabela) => {
  tabela.hashes().forEach(({ seção, quantidade }) => BibliotecaPage.validarContador(seção, Number(quantidade)));
});

Then(
  "o trabalho {string} deve mostrar o tipo {string}, o selo {string} e o autor {string}",
  (titulo, tipo, selo, autor) => {
    BibliotecaPage.validarCartao(titulo, { tipo, selo, autor });
  }
);

When("pesquiso {string} na Biblioteca", (termo) => {
  BibliotecaPage.buscar(termo);
});

Then("devo ver o aviso {string} na Biblioteca", (texto) => {
  BibliotecaPage.validarAviso(texto);
});

// ---------- Envio ----------
When("abro o envio de trabalho", () => {
  BibliotecaPage.abrirEnvio();
});

When("escolho o tipo {string} no envio", (tipo) => {
  BibliotecaPage.escolherTipo(tipo);
});

Then("o campo do tipo de trabalho escolar deve estar {string}", (estado) => {
  BibliotecaPage.validarCampoSubtipo(estado === "visível");
});

When(
  "preencho o envio com o título {string}, a descrição {string}, o tipo {string}, o subtipo {string} e o arquivo {string}",
  (titulo, descricao, tipo, subtipo, arquivo) => {
    BibliotecaPage.preencherEnvio({ titulo, descricao, tipo, subtipo, arquivo });
  }
);

When("preencho o envio com o título {string} e o arquivo {string}", (titulo, arquivo) => {
  BibliotecaPage.preencherEnvio({ titulo, arquivo });
});

When("preencho o envio só com o arquivo {string}", (arquivo) => {
  BibliotecaPage.preencherEnvio({ arquivo });
});

When("envio o trabalho", () => {
  euMesmo().then((eu) =>
    BibliotecaPage.enviarSimulado(eu).then((corpo) => cy.wrap(corpo, { log: false }).as("envioDoTrabalho"))
  );
});

When("envio o trabalho para o servidor", () => {
  BibliotecaPage.enviarDeVerdade().should("eq", 400);
});

When("tento enviar o trabalho", () => {
  BibliotecaPage.tentarEnviarSemEnviar();
});

Then("o envio deve levar o título {string}, o tipo {string}, o subtipo {string} e o arquivo {string}", (titulo, tipo, subtipo, arquivo) => {
  cy.get("@envioDoTrabalho").then((corpo) => {
    expect(corpo, "título").to.include(`name="title"\r\n\r\n${titulo}`);
    expect(corpo, "tipo").to.include(`name="workType"\r\n\r\n${tipo}`);
    expect(corpo, "subtipo").to.include(`name="schoolWorkSubtype"\r\n\r\n${subtipo}`);
    expect(corpo, "arquivo").to.include(`filename="${arquivo}"`);
  });
});

Then("a janela de envio deve fechar", () => {
  BibliotecaPage.validarModalFechado();
});

Then("nenhum trabalho deve ser enviado", () => {
  BibliotecaPage.validarCampoObrigatorioVazio();
  BibliotecaPage.validarNadaEnviado();
});

Then("devo ver o erro {string} no envio", (mensagem) => {
  BibliotecaPage.validarErroNoEnvio(mensagem);
});
