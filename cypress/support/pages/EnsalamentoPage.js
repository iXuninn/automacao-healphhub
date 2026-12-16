import el from "../elements/InstituicoesElements";
import AppPage from "./AppPage";

const { ensalamento: e, janelaAula, agendamentos: a, janelaAgendamento: j } = el;

// Colunas da grade, depois da coluna "Horário"
const DIAS = ["Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];
const SUBVISOES = { "Aulas fixas": "fixas", "Agendamentos recorrentes": "mensal" };

// Cores da grade: valor do site -> como o navegador devolve o estilo
const RGB = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`;
};

function colunaDoDia(dia) {
  const indice = DIAS.indexOf(dia);
  if (indice < 0) throw new Error(`Dia desconhecido: "${dia}". Opções: ${DIAS.join(", ")}`);
  return indice + 1;
}

// Aba Ensalamento: grade semanal por sala e agendamentos do mês
class EnsalamentoPage {
  abrirSubvisao(nome) {
    const id = SUBVISOES[nome];
    if (!id) throw new Error(`Visão desconhecida: "${nome}"`);
    cy.get(e.subvisao(id)).click();
    cy.get(e.conteudoSubvisao(id)).should("be.visible");
  }

  // ---------- Campus e salas pelas abas da grade ----------
  adicionarCampusPelaAba(nome) {
    cy.intercept("POST", "**/api/web/institutions/*/campuses").as("adicionarCampus");
    cy.get(e.novoCampus).click();
    cy.get(e.nomeNovoCampus).type(`${nome}{enter}`);
    return cy.wait("@adicionarCampus");
  }

  adicionarSalaPelaAba(nome) {
    cy.intercept("POST", "**/api/web/institutions/*/rooms").as("adicionarSala");
    cy.get(e.novaSala).click();
    cy.get(e.nomeNovaSala).type(`${nome}{enter}`);
    return cy.wait("@adicionarSala");
  }

  validarAbaDeCampusAtiva(nome) {
    cy.contains(e.abaCampus, nome).should("be.visible").and("have.class", "text-white");
  }

  validarAbaDeSalaAtiva(nome) {
    cy.contains(e.abaSala, nome).should("be.visible").and("have.class", "text-white");
  }

  validarCabecalhoDaSala(nome, detalhes) {
    cy.get(e.cabecalhoSala).should("be.visible").find("p").first().should("have.text", nome);
    if (detalhes) cy.get(e.cabecalhoSala).find("p").eq(1).should("have.text", detalhes);
  }

  validarTextoDaGrade(texto) {
    cy.get(e.grade).should("be.visible").and("have.text", texto);
  }

  validarAvisoSemSala(texto) {
    cy.get(e.abasSala).should("contain.text", texto);
  }

  // ---------- Horários ----------
  gerarHorarios() {
    cy.intercept("POST", "**/api/web/institutions/*/schedule/slots", cy.spy().as("criarHorario"));
    cy.get(e.gerarHorarios).click();
  }

  validarHorariosCriados(quantidade) {
    cy.get("@criarHorario").should("have.callCount", quantidade);
  }

  validarQuantidadeDeHorarios(quantidade) {
    cy.get(e.linhaHorario).should("have.length", quantidade);
  }

  validarHorarioNaPosicao(posicao, rotulo) {
    cy.get(e.linhaHorario).eq(posicao - 1).find("td span").first().should("have.text", rotulo);
  }

  validarUltimoHorario(rotulo) {
    cy.get(e.linhaHorario).last().find("td span").first().should("have.text", rotulo);
  }

  linha(rotulo) {
    return cy.contains(e.linhaHorario, rotulo);
  }

  renomearHorario(rotulo, novo) {
    cy.intercept("PUT", "**/api/web/institutions/*/schedule/slots/*").as("renomearHorario");
    this.linha(rotulo).find(e.renomearHorario).click();
    cy.get(e.grade).find("input").clear();
    cy.get(e.grade).find("input").type(`${novo}{enter}`);
    return cy.wait("@renomearHorario");
  }

  removerHorario(rotulo) {
    cy.intercept("DELETE", "**/api/web/institutions/*/schedule/slots/*").as("removerHorario");
    this.linha(rotulo).find(e.removerHorario).click();
    AppPage.confirmarDialogo();
    return cy.wait("@removerHorario");
  }

  validarHorario(rotulo) {
    this.linha(rotulo).should("be.visible");
  }

  validarHorarioAusente(rotulo) {
    cy.get(e.grade).should("not.contain.text", rotulo);
  }

  // ---------- Aulas (células) ----------
  celula(rotulo, dia) {
    return this.linha(rotulo).find("td").eq(colunaDoDia(dia));
  }

  abrirCelula(rotulo, dia) {
    this.celula(rotulo, dia).click();
    cy.get(janelaAula.janela).should("be.visible");
  }

  validarTituloDaJanelaDeAula(titulo) {
    cy.get(janelaAula.titulo).should("have.text", titulo);
  }

  preencherAula(conteudo, cor) {
    cy.get(janelaAula.conteudo).clear();
    if (conteudo) cy.get(janelaAula.conteudo).type(conteudo);
    if (cor) cy.get(janelaAula.cor(cor)).click();
  }

  salvarAula() {
    cy.intercept("PUT", "**/api/web/institutions/*/schedule/cells").as("salvarAula");
    cy.get(janelaAula.salvar).click();
    return cy.wait("@salvarAula");
  }

  validarAula(rotulo, dia, conteudo, cor) {
    this.celula(rotulo, dia).should("have.text", conteudo);
    if (cor) this.celula(rotulo, dia).should("have.css", "background-color", RGB(cor));
  }

  validarGradeSomenteLeitura() {
    cy.get(e.caixaGerar).should("not.be.visible");
    cy.get(e.novoCampus).should("not.exist");
    cy.get(e.novaSala).should("not.exist");
    cy.get(e.grade).find(e.renomearHorario).should("not.exist");
    cy.get(e.grade).find(e.removerHorario).should("not.exist");
    cy.get(e.grade).find("td[onclick]").should("not.exist");
  }

  // ---------- Agendamentos do mês ----------
  validarMes(texto) {
    cy.get(a.mes).should("have.text", texto);
  }

  // Espera a busca do mês exato (ex.: "2027-01"): uma busca atrasada do mês anterior, feita ao
  // abrir a visão, não pode ser confundida com a do mês novo.
  mudarMes(direcao, mesEsperado) {
    cy.intercept({
      method: "GET",
      url: "**/api/web/institutions/*/schedule/bookings*",
      query: { month: mesEsperado },
    }).as("agendamentosDoMes");
    cy.get(direcao === "seguinte" ? a.mesSeguinte : a.mesAnterior).click();
    return cy.wait("@agendamentosDoMes");
  }

  abrirNovoAgendamento() {
    cy.get(a.adicionar).click();
    cy.get(j.janela).should("be.visible");
  }

  agendamento(titulo) {
    return cy.contains(a.item, titulo);
  }

  abrirEdicaoDoAgendamento(titulo) {
    this.agendamento(titulo).find(a.editar).click();
    cy.get(j.janela).should("be.visible");
  }

  validarTituloDaJanelaDeAgendamento(titulo) {
    cy.get(j.titulo).should("have.text", titulo);
  }

  preencherAgendamento(dados) {
    Object.entries(dados).forEach(([campo, valor]) => {
      const seletor = j.campos[campo];
      if (!seletor) throw new Error(`Campo desconhecido: "${campo}"`);
      cy.get(seletor).then(($campo) => {
        if ($campo.is("select")) {
          cy.get(seletor).select(valor);
        } else {
          cy.get(seletor).clear();
          if (valor) cy.get(seletor).type(valor);
        }
      });
    });
  }

  // metodo: POST (novo) ou PUT (edição)
  salvarAgendamento(metodo) {
    cy.intercept({ method: metodo, pathname: /\/api\/web\/institutions\/\d+\/schedule\/bookings(\/\d+)?$/ }).as(
      "salvarAgendamento"
    );
    cy.get(j.salvar).click();
    return cy.wait("@salvarAgendamento");
  }

  salvarAgendamentoSemEnviar() {
    cy.intercept({ method: /POST|PUT/, pathname: /\/api\/web\/institutions\/\d+\/schedule\/bookings/ }, cy.spy().as("envioDeAgendamento"));
    cy.get(j.salvar).click();
  }

  validarErroDoAgendamento(texto) {
    cy.get(j.erro).should("be.visible").and("have.text", texto);
  }

  validarNadaEnviadoDeAgendamento() {
    cy.get("@envioDeAgendamento").should("not.have.been.called");
  }

  validarAgendamento(titulo, textos = []) {
    this.agendamento(titulo).should("be.visible");
    textos.forEach((texto) => this.agendamento(titulo).should("contain.text", texto));
  }

  removerAgendamento(titulo) {
    cy.intercept("DELETE", "**/api/web/institutions/*/schedule/bookings/*").as("removerAgendamento");
    this.agendamento(titulo).find(a.remover).click();
    AppPage.confirmarDialogo();
    return cy.wait("@removerAgendamento");
  }

  validarSemAgendamentos() {
    cy.get(a.lista).should("have.text", "Nenhum agendamento neste mês.");
  }

  validarAgendamentosSomenteLeitura() {
    cy.get(a.caixaAdicionar).should("not.be.visible");
    cy.get(a.lista).find(a.editar).should("not.exist");
    cy.get(a.lista).find(a.remover).should("not.exist");
  }
}

export default new EnsalamentoPage();
