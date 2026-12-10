import { Before, After, Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import AppPage from "../pages/AppPage";
import EventosPage, { urlImagemSimulada } from "../pages/EventosPage";
import { PESSOA, pessoaCriaEvento } from "../api/PessoaApi";
import { PREFIXO_EVENTO as PREFIXO, EVENTO_PADRAO, COM_INGRESSOS } from "../eventosDados";

// Todo evento dos testes começa com "[Automação]". No fim do cenário, apago os que a conta de teste
// criou, desfaço a presença confirmada e tiro dos salvos. Os eventos da outra pessoa (conta
// descartável) somem quando ela apaga a própria conta.
const ORIGEM = () => ({ Origin: Cypress.config("baseUrl") });
const SEM_LOG = { log: false };

let eventosSalvos = [];

Before({ tags: "@eventos" }, () => {
  eventosSalvos = [];
});

After({ tags: "@eventos" }, () => {
  eventosSalvos.forEach((id) =>
    cy.request({ method: "DELETE", url: `/api/web/saved-items/event/${id}`, headers: ORIGEM(), failOnStatusCode: false, ...SEM_LOG })
  );
  cy.request({ url: "/api/web/users/me", ...SEM_LOG }).then(({ body }) => {
    const meuId = body.user.id;
    (body.user.confirmedEvents || [])
      .filter((evento) => (evento.title || "").startsWith(PREFIXO))
      .forEach((evento) =>
        cy.request({ method: "DELETE", url: `/api/web/events/${evento.id}/confirm`, headers: ORIGEM(), failOnStatusCode: false, ...SEM_LOG })
      );
    ["/api/web/events", "/api/web/events/mine/archived"].forEach((url) => {
      cy.request({ url, ...SEM_LOG })
        .its("body.events")
        .then((eventos) =>
          eventos
            .filter((evento) => evento.created_by === meuId && (evento.title || "").startsWith(PREFIXO))
            .forEach((evento) => cy.request({ method: "DELETE", url: `/api/web/events/${evento.id}`, headers: ORIGEM(), ...SEM_LOG }))
        );
    });
  });
});

function diasAtras(dias) {
  const data = new Date(Date.now() - dias * 24 * 60 * 60 * 1000);
  return data.toISOString().slice(0, 10);
}

function criarMeuEvento(titulo, extras = {}) {
  cy.request({ method: "POST", url: "/api/web/events", body: { ...EVENTO_PADRAO, title: titulo, ...extras }, headers: ORIGEM(), ...SEM_LOG }).then(
    ({ body }) => cy.wrap(body.event, SEM_LOG).as("evento")
  );
}

function pessoaCriaEventoDoCenario(titulo, extras = {}) {
  pessoaCriaEvento(PESSOA, { ...EVENTO_PADRAO, title: titulo, ...extras }).then((evento) => cy.wrap(evento, SEM_LOG).as("evento"));
}

// ---------- Eventos prontos (pela API) ----------
Given("que organizo o evento {string}", (titulo) => criarMeuEvento(titulo));
Given("que organizo o evento {string} com venda de ingressos", (titulo) => criarMeuEvento(titulo, COM_INGRESSOS));
// Arquivado = data de término antes de hoje (folga de 2 dias para o fuso do banco)
Given("que organizo o evento {string} que já terminou", (titulo) => criarMeuEvento(titulo, { endDate: diasAtras(2) }));
Given("que essa pessoa criou o evento {string}", (titulo) => pessoaCriaEventoDoCenario(titulo));
Given("que essa pessoa criou o evento online {string}", (titulo) => pessoaCriaEventoDoCenario(titulo, { type: "Online" }));
Given("que essa pessoa criou o evento {string} com venda de ingressos", (titulo) =>
  pessoaCriaEventoDoCenario(titulo, COM_INGRESSOS)
);

Given("que confirmei presença nesse evento", () => {
  cy.get("@evento").then(({ id }) =>
    cy.request({ method: "POST", url: `/api/web/events/${id}/confirm`, headers: ORIGEM(), ...SEM_LOG })
  );
});

// ---------- Tela ----------
When("abro a tela de Eventos", () => {
  EventosPage.abrirTela();
});

Then("devo ver a tela de Eventos com as abas Descobrir, Seus eventos e Perto de você", () => {
  EventosPage.validarTela();
});

When("abro a aba {string} dos eventos", (aba) => {
  EventosPage.abrirAba(aba);
});

Then("devo ver a aba {string} dos eventos com o título {string}", (aba, titulo) => {
  EventosPage.validarAbaAberta(aba, titulo);
});

Then("devo ver o evento {string} em {string}", (titulo, lista) => {
  EventosPage.validarCartao(lista, titulo);
});

Then("o evento {string} não deve aparecer em {string}", (titulo, lista) => {
  EventosPage.validarForaDaLista(lista, titulo);
});

Then("o cartão do evento {string} deve mostrar o selo {string}, a data {string} e o local {string}", (titulo, selo, data, local) => {
  EventosPage.validarCartao("Seus eventos", titulo, { selo, data, local });
});

Then("o cartão do evento {string} deve mostrar o selo {string} e a imagem enviada", (titulo, selo) => {
  EventosPage.validarCartao("Seus eventos", titulo, { selo });
  EventosPage.validarImagemDoCartao("Seus eventos", titulo, urlImagemSimulada());
});

Then("devo ver o evento {string} na lista Você organiza", (titulo) => {
  EventosPage.validarNaListaOrganizo(titulo);
});

Then("o evento {string} não deve aparecer na lista Você organiza", (titulo) => {
  EventosPage.validarForaDaListaOrganizo(titulo);
});

When("pesquiso {string} nos eventos", (termo) => {
  EventosPage.buscar(termo);
});

Then("o evento {string} deve aparecer na busca", (titulo) => {
  EventosPage.validarBusca(titulo, true);
});

Then("o evento {string} não deve aparecer na busca", (titulo) => {
  EventosPage.validarBusca(titulo, false);
});

When("abro os eventos arquivados", () => {
  EventosPage.abrirArquivados();
});

// ---------- Criar ----------
When("abro a criação de evento", () => {
  EventosPage.abrirCriacao();
});

When("crio o evento {string} na data {string} em {string} com a descrição {string}", (titulo, data, local, descricao) => {
  EventosPage.abrirCriacao();
  EventosPage.preencher({ titulo, data, local, descricao });
  EventosPage.salvarEvento().then((corpo) => cy.wrap(corpo, SEM_LOG).as("eventoEnviado"));
});

When("crio o evento online {string} com a imagem {string}", (titulo, imagem) => {
  EventosPage.abrirCriacao();
  EventosPage.preencher({ titulo, data: EVENTO_PADRAO.date, tipo: "Online", local: "https://meet.google.com", descricao: EVENTO_PADRAO.description });
  EventosPage.anexarImagem(imagem);
  EventosPage.salvarEvento().then((corpo) => cy.wrap(corpo, SEM_LOG).as("eventoEnviado"));
});

Then("o evento deve ser enviado com o tipo {string} e a imagem enviada", (tipo) => {
  cy.get("@eventoEnviado").then((corpo) => {
    expect(corpo.type, "tipo").to.eq(tipo);
    expect(corpo.image, "imagem").to.eq(urlImagemSimulada());
  });
});

Then("a janela de criação do evento deve fechar", () => {
  EventosPage.validarModalCriacaoFechado();
});

const CAMPOS = { título: "titulo", data: "data", local: "local", descrição: "descricao" };

When("tento criar um evento sem o campo {string}", (campo) => {
  const dados = { titulo: `${PREFIXO} Evento incompleto`, data: EVENTO_PADRAO.date, local: EVENTO_PADRAO.location, descricao: EVENTO_PADRAO.description };
  delete dados[CAMPOS[campo]];
  EventosPage.abrirCriacao();
  EventosPage.preencher(dados);
  EventosPage.salvarSemEnviar();
});

When("tento criar um evento vendendo ingressos sem informar os preços", () => {
  EventosPage.abrirCriacao();
  EventosPage.preencher({ titulo: `${PREFIXO} Evento sem preço`, data: EVENTO_PADRAO.date, local: EVENTO_PADRAO.location, descricao: EVENTO_PADRAO.description });
  EventosPage.ativarVendaDeIngressos({ quantidade: "10" });
  EventosPage.salvarSemEnviar();
});

Then("nenhum evento deve ser criado", () => {
  EventosPage.validarNadaEnviado();
});

When("ativo a venda de ingressos com inteira {string} e meia {string}", (inteira, meia) => {
  EventosPage.ativarVendaDeIngressos({ inteira, meia });
});

Then("devo ver a prévia {string}", (texto) => {
  EventosPage.validarPreviaTaxa(texto);
});

// ---------- Abrir, editar, excluir ----------
When("abro esse evento pela lista Você organiza", () => {
  cy.get("@evento").then(({ title }) => EventosPage.linhaLateral(title).click());
});

When("abro o evento {string} em {string}", (titulo, lista) => {
  EventosPage.cartao(lista, titulo).click();
});

When("salvo o evento em {string}", (lista) => {
  cy.get("@evento").then(({ id }) => {
    eventosSalvos.push(id);
    EventosPage.alternarSalvo(lista, id);
  });
});

Then("o evento deve ficar marcado como salvo", () => {
  cy.get("@evento").then(({ id }) => EventosPage.validarSalvo("#view-eventos", id, true));
});

When("removo o evento dos salvos na tela de itens salvos", () => {
  cy.intercept("DELETE", "**/api/web/saved-items/**").as("removerSalvo");
  cy.get("@evento").then(({ id }) => cy.get("#savedItemsList").find(`[data-saved-key="event:${id}"]`).click());
  cy.wait("@removerSalvo").its("response.statusCode").should("eq", 200);
});

Then("devo ver o evento {string} nos itens salvos", (titulo) => {
  cy.get("#savedItemsList").should("contain", titulo);
  cy.get("@evento").then(({ id }) => EventosPage.validarSalvo("#savedItemsList", id, true));
});

Then("o evento deve aparecer desmarcado nos itens salvos", () => {
  cy.get("@evento").then(({ id }) => EventosPage.validarSalvo("#savedItemsList", id, false));
});

When("mudo o título do evento para {string}", (titulo) => {
  EventosPage.preencher({ titulo });
  EventosPage.salvarEvento("PUT");
});

Then("devo ver a edição do evento preenchida com os dados atuais", () => {
  cy.get("@evento").then(({ title, date, location, description }) =>
    EventosPage.validarEdicaoAberta({ titulo: title, data: date, local: location, descricao: description })
  );
});

When("volto para o Início", () => {
  AppPage.navegarPara("Início");
});
