import { EventosElements as el } from "../elements/EventosElements";
import AppPage from "./AppPage";

// Tela de Eventos: abas, lista "Você organiza", busca, criar/editar/excluir e arquivados
const ABAS = { Descobrir: "descobrir", "Seus eventos": "seus", "Perto de você": "perto" };
const GRADES = { Descobrir: el.gradeDescobrir, "Seus eventos": el.gradeSeus, Arquivados: el.gradeArquivados };
const OK_OU_CACHE = [200, 304];

function idDaAba(nome) {
  const id = ABAS[nome];
  if (!id) throw new Error(`Aba desconhecida: "${nome}". Opções: ${Object.keys(ABAS).join(", ")}`);
  return id;
}

function gradeDa(nome) {
  const grade = GRADES[nome];
  if (!grade) throw new Error(`Lista desconhecida: "${nome}". Opções: ${Object.keys(GRADES).join(", ")}`);
  return grade;
}

export function urlImagemSimulada() {
  return `${Cypress.config("baseUrl")}/assets/img/icon-192.png`;
}

class EventosPage {
  // O site busca os eventos assim que a página carrega (antes de abrir a aba). Para enxergar o que
  // foi criado pela API no cenário, a página é recarregada antes de abrir a aba.
  abrirTela() {
    cy.intercept("GET", "**/api/web/events").as("carregarEventos");
    cy.reload();
    cy.wait("@carregarEventos").its("response.statusCode").should("be.oneOf", OK_OU_CACHE);
    AppPage.navegarPara("Eventos");
    cy.get(el.tela).should("be.visible");
    cy.get(el.listaOrganizo).should("not.contain", "Carregando...");
  }

  validarTela() {
    Object.entries(ABAS).forEach(([nome, id]) => cy.get(el.aba(id)).should("be.visible").and("contain", nome));
    cy.get(el.botaoCriar).should("be.visible").and("contain", "Criar evento");
    cy.get(el.botaoArquivados).should("be.visible").and("contain", "Eventos arquivados");
    this.validarAbaAberta("Descobrir", "Eventos em destaque");
    cy.get(el.gradeDescobrir).should("not.contain", "Carregando eventos...");
  }

  abrirAba(nome) {
    cy.get(el.aba(idDaAba(nome))).click();
  }

  validarAbaAberta(nome, titulo) {
    const id = idDaAba(nome);
    cy.get(el.conteudoAba(id)).should("be.visible").and("contain", titulo);
    cy.get(el.aba(id)).should("have.class", "bg-sky-50");
    Object.values(ABAS)
      .filter((outra) => outra !== id)
      .forEach((outra) => cy.get(el.conteudoAba(outra)).should("not.be.visible"));
  }

  // ---------- Cartões e lista lateral ----------
  cartao(lista, titulo) {
    return cy.contains(`${gradeDa(lista)} ${el.cartao}`, titulo);
  }

  validarCartao(lista, titulo, { selo, data, local } = {}) {
    this.cartao(lista, titulo).should("be.visible");
    if (selo) this.cartao(lista, titulo).should("contain", selo);
    if (data) this.cartao(lista, titulo).should("contain", data);
    if (local) this.cartao(lista, titulo).should("contain", local);
  }

  validarForaDaLista(lista, titulo) {
    cy.get(gradeDa(lista)).should("not.contain", titulo);
  }

  validarImagemDoCartao(lista, titulo, url) {
    this.cartao(lista, titulo).find("img").should("have.attr", "src", url);
  }

  linhaLateral(titulo) {
    return cy.contains(`${el.listaOrganizo} ${el.linhaLateral}`, titulo);
  }

  validarNaListaOrganizo(titulo) {
    this.linhaLateral(titulo).should("be.visible");
  }

  validarForaDaListaOrganizo(titulo) {
    cy.get(el.listaOrganizo).should("not.contain", titulo);
  }

  buscar(termo) {
    cy.get(el.busca).clear();
    cy.get(el.busca).type(termo, { delay: 0 });
  }

  validarBusca(titulo, visivel) {
    const condicao = visivel ? "be.visible" : "not.be.visible";
    this.linhaLateral(titulo).should(condicao);
    this.cartao("Seus eventos", titulo).should(condicao);
  }

  abrirArquivados() {
    cy.intercept("GET", "**/api/web/events/mine/archived").as("carregarArquivados");
    cy.get(el.botaoArquivados).click();
    cy.wait("@carregarArquivados").its("response.statusCode").should("be.oneOf", OK_OU_CACHE);
    cy.get(el.conteudoAba("arquivados")).should("be.visible").and("contain", "Eventos arquivados");
  }

  // ---------- Salvar ----------
  alternarSalvo(lista, id) {
    cy.intercept("POST", "**/api/web/saved-items").as("alternarSalvo");
    cy.intercept("DELETE", "**/api/web/saved-items/**").as("alternarSalvo");
    cy.get(gradeDa(lista)).find(el.botaoSalvar(id)).click();
    cy.wait("@alternarSalvo").its("response.statusCode").should("be.oneOf", [200, 201]);
  }

  validarSalvo(escopo, id, salvo) {
    cy.get(escopo).find(el.botaoSalvar(id)).find("i").should("have.class", salvo ? "fa-solid" : "fa-regular");
  }

  // ---------- Criar / editar ----------
  abrirCriacao() {
    cy.get(el.botaoCriar).click();
    cy.get(el.modalCriar).should("be.visible");
    cy.get(el.tituloModalCriar).should("have.text", "Criar Novo Evento");
  }

  preencher({ titulo, data, tipo, local, descricao }) {
    const escrever = (seletor, texto) => {
      cy.get(seletor).clear();
      cy.get(seletor).type(texto, { delay: 0 });
    };
    if (titulo) escrever(el.titulo, titulo);
    if (data) escrever(el.data, data);
    if (tipo) cy.get(el.tipo).select(tipo);
    if (local) escrever(el.local, local);
    if (descricao) escrever(el.descricao, descricao);
  }

  // Sem armazenamento S3 no ambiente local: o envio da imagem é simulado (devolve uma URL)
  anexarImagem(arquivo) {
    cy.intercept("POST", "**/api/web/uploads", { statusCode: 200, body: { url: urlImagemSimulada() } }).as("enviarImagem");
    cy.get(el.arquivoImagem).selectFile(`cypress/fixtures/${arquivo}`, { force: true });
    cy.get(el.nomeImagem).should("have.text", arquivo);
    cy.get(el.previaImagem).should("be.visible");
  }

  ativarVendaDeIngressos({ inteira, meia, quantidade } = {}) {
    cy.get(el.venderIngressos).check({ force: true });
    if (inteira) cy.get(el.precoInteira).type(inteira, { delay: 0 });
    if (meia) cy.get(el.precoMeia).type(meia, { delay: 0 });
    if (quantidade) cy.get(el.quantidade).type(quantidade, { delay: 0 });
  }

  validarPreviaTaxa(texto) {
    cy.get(el.previaTaxa).should("be.visible").and("contain", texto);
  }

  salvarEvento(metodo = "POST") {
    const url = metodo === "POST" ? "**/api/web/events" : "**/api/web/events/*";
    cy.intercept(metodo, url).as("salvarEvento");
    cy.get(el.botaoSalvarEvento).click();
    return cy.wait("@salvarEvento").then(({ request, response }) => {
      expect(response.statusCode, "evento salvo").to.be.oneOf([200, 201]);
      return request.body;
    });
  }

  salvarSemEnviar() {
    cy.intercept("POST", "**/api/web/events", cy.spy().as("envioEvento"));
    cy.get(el.botaoSalvarEvento).click();
  }

  validarNadaEnviado() {
    cy.get("@envioEvento").should("not.have.been.called");
    cy.get(el.modalCriar).should("be.visible");
  }

  validarModalCriacaoFechado() {
    cy.get(el.modalCriar).should("not.be.visible");
  }

  validarEdicaoAberta({ titulo, data, local, descricao }) {
    cy.get(el.modalCriar).should("be.visible");
    cy.get(el.tituloModalCriar).should("have.text", "Editar Evento");
    cy.get(el.botaoSalvarEvento).should("contain", "Salvar Alterações");
    cy.get(el.titulo).should("have.value", titulo);
    cy.get(el.data).should("have.value", data);
    cy.get(el.local).should("have.value", local);
    cy.get(el.descricao).should("have.value", descricao);
  }
}

export default new EventosPage();
