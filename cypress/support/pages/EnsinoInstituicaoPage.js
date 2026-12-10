import el from "../elements/InstituicoesElements";
import AppPage from "./AppPage";

const { campus, sala, cursos, janelaCurso, detalheCurso: d } = el;

function preencher(campos, dados) {
  Object.entries(dados).forEach(([campo, valor]) => {
    const seletor = campos[campo];
    if (!seletor) throw new Error(`Campo desconhecido: "${campo}"`);
    if (valor === "") return; // deixado em branco
    cy.get(seletor).then(($campo) => {
      if ($campo.is("select")) {
        cy.get(seletor).select(valor);
      } else {
        cy.get(seletor).clear();
        cy.get(seletor).type(valor);
      }
    });
  });
}

// Páginas de ensino: campus e salas (aba Ensalamento) e cursos com professores e grade (aba Cursos)
class EnsinoInstituicaoPage {
  // ---------- Campus ----------
  adicionarCampus(nome) {
    cy.intercept("POST", "**/api/web/institutions/*/campuses").as("adicionarCampus");
    cy.get(campus.nome).type(nome);
    cy.get(campus.adicionar).click();
    return cy.wait("@adicionarCampus");
  }

  adicionarCampusSemNome() {
    cy.intercept("POST", "**/api/web/institutions/*/campuses", cy.spy().as("envioDeCampus"));
    cy.get(campus.nome).clear();
    cy.get(campus.adicionar).click();
  }

  validarNadaEnviadoDeCampus() {
    cy.get("@envioDeCampus").should("not.have.been.called");
  }

  validarCampus(nome) {
    cy.contains(campus.item, nome).should("be.visible");
  }

  removerCampus(nome) {
    cy.intercept("DELETE", "**/api/web/institutions/*/campuses/*").as("removerCampus");
    cy.contains(campus.item, nome).find(campus.remover).click();
    AppPage.confirmarDialogo();
    return cy.wait("@removerCampus");
  }

  validarListaDeCampusVazia() {
    cy.get(campus.lista).should("have.text", "Nenhum campus cadastrado ainda.");
  }

  // ---------- Salas ----------
  adicionarSala(dados) {
    cy.intercept("POST", "**/api/web/institutions/*/rooms").as("adicionarSala");
    preencher(sala.campos, dados);
    cy.get(sala.adicionar).click();
    return cy.wait("@adicionarSala");
  }

  validarCampusNaEscolhaDaSala(nome) {
    cy.get(sala.campos.campus).find("option").should("contain.text", nome);
  }

  validarSala(nome) {
    cy.contains(sala.item, nome).should("be.visible");
  }

  removerSala(nome) {
    cy.intercept("DELETE", "**/api/web/institutions/*/rooms/*").as("removerSala");
    cy.contains(sala.item, nome).find(sala.remover).click();
    AppPage.confirmarDialogo();
    return cy.wait("@removerSala");
  }

  validarListaDeSalasVazia() {
    cy.get(sala.lista).should("have.text", "Nenhuma sala cadastrada ainda.");
  }

  validarSemGestaoDoEnsalamento() {
    cy.get(campus.caixa).should("not.be.visible");
    cy.get(sala.caixa).should("not.be.visible");
  }

  // ---------- Cursos ----------
  abrirNovoCurso() {
    cy.get(cursos.adicionar).click();
    cy.get(janelaCurso.janela).should("be.visible");
  }

  curso(nome) {
    return cy.contains(cursos.item, nome);
  }

  abrirEdicaoDoCurso(nome) {
    this.curso(nome).find(cursos.editar).click();
    cy.get(janelaCurso.janela).should("be.visible");
  }

  validarTituloDaJanela(titulo) {
    cy.get(janelaCurso.titulo).should("have.text", titulo);
  }

  preencherCurso(dados) {
    preencher(janelaCurso.campos, dados);
  }

  // metodo: POST (novo) ou PUT (edição)
  salvarCurso(metodo) {
    cy.intercept({ method: metodo, pathname: /\/api\/web\/institutions\/\d+\/courses(\/\d+)?$/ }).as("salvarCurso");
    cy.get(janelaCurso.salvar).click();
    return cy.wait("@salvarCurso");
  }

  salvarCursoSemEnviar() {
    cy.intercept({ pathname: /\/api\/web\/institutions\/\d+\/courses/, method: /POST|PUT/ }, cy.spy().as("envioDeCurso"));
    cy.get(janelaCurso.salvar).click();
  }

  validarErroDoCurso(texto) {
    cy.get(janelaCurso.erro).should("be.visible").and("have.text", texto);
  }

  validarNadaEnviadoDeCurso() {
    cy.get("@envioDeCurso").should("not.have.been.called");
  }

  validarCurso(nome, textos = []) {
    this.curso(nome).should("be.visible");
    textos.forEach((texto) => this.curso(nome).should("contain.text", texto));
  }

  validarCursoAusente(nome) {
    cy.get(cursos.lista).should("not.contain.text", nome);
  }

  excluirCurso(nome) {
    cy.intercept("DELETE", "**/api/web/institutions/*/courses/*").as("excluirCurso");
    this.curso(nome).find(cursos.excluir).click();
    AppPage.confirmarDialogo();
    return cy.wait("@excluirCurso");
  }

  validarListaDeCursosVazia() {
    cy.get(cursos.lista).should("contain.text", "Nenhum curso cadastrado ainda.");
  }

  validarSemGestaoDeCursos() {
    cy.get(cursos.caixaAdicionar).should("not.be.visible");
    cy.get(cursos.item).find(cursos.excluir).should("not.exist");
  }

  // ---------- Detalhe do curso ----------
  abrirDetalhe(nome) {
    this.curso(nome).find("p").first().click();
    cy.get(d.janela).should("be.visible");
    cy.get(d.nome).should("have.text", nome);
  }

  adicionarProfessor({ nome = "", disciplina = "" }) {
    cy.intercept("POST", "**/api/web/institutions/*/courses/*/professors").as("adicionarProfessor");
    if (nome) cy.get(d.nomeProfessor).type(nome);
    if (disciplina) cy.get(d.disciplinaProfessor).type(disciplina);
    cy.get(d.adicionarProfessor).click();
    return cy.wait("@adicionarProfessor");
  }

  adicionarProfessorSemNome() {
    cy.intercept("POST", "**/api/web/institutions/*/courses/*/professors", cy.spy().as("envioDeProfessor"));
    cy.get(d.adicionarProfessor).click();
  }

  vincularPerfilDoProfessor(nome) {
    cy.get(d.buscaProfessor).type(nome);
    cy.contains(d.resultadoProfessor, nome).click();
    cy.get(d.professorEscolhido).should("contain.text", nome);
  }

  confirmarProfessor() {
    cy.intercept("POST", "**/api/web/institutions/*/courses/*/professors").as("adicionarProfessor");
    cy.get(d.adicionarProfessor).click();
    return cy.wait("@adicionarProfessor");
  }

  validarProfessor(texto, { vinculado = false } = {}) {
    cy.contains(d.linhaProfessor, texto)
      .should("be.visible")
      .find(d.perfilVinculado)
      .should(vinculado ? "exist" : "not.exist");
  }

  removerProfessor(nome) {
    cy.intercept("DELETE", "**/api/web/institutions/*/courses/*/professors/*").as("removerProfessor");
    cy.contains(d.linhaProfessor, nome).find(d.removerProfessor).click();
    AppPage.confirmarDialogo();
    return cy.wait("@removerProfessor");
  }

  validarSemProfessores() {
    cy.get(d.professores).should("have.text", "Nenhum professor cadastrado ainda.");
  }

  validarNadaEnviadoDeProfessor() {
    cy.get("@envioDeProfessor").should("not.have.been.called");
  }

  adicionarDisciplina({ semestre = "", nome = "", carga = "" }) {
    cy.intercept("POST", "**/api/web/institutions/*/courses/*/subjects", cy.spy().as("envioDeDisciplina")).as(
      "adicionarDisciplina"
    );
    if (semestre) cy.get(d.semestre).type(semestre);
    if (nome) cy.get(d.nomeDisciplina).type(nome);
    if (carga) cy.get(d.cargaDisciplina).type(carga);
    cy.get(d.adicionarDisciplina).click();
  }

  esperarDisciplina() {
    return cy.wait("@adicionarDisciplina");
  }

  validarNadaEnviadoDeDisciplina() {
    cy.get("@envioDeDisciplina").should("not.have.been.called");
  }

  validarDisciplina(semestre, nome, carga) {
    // O bloco do semestre é a menor div que contém o título ("1º Semestre")
    cy.get(d.grade).contains("div", semestre).within(() => {
      cy.contains("div.justify-between", nome).should("be.visible").and("contain.text", carga);
    });
  }

  removerDisciplina(nome) {
    cy.intercept("DELETE", "**/api/web/institutions/*/courses/*/subjects/*").as("removerDisciplina");
    cy.contains(`${d.grade} div.justify-between`, nome).find(d.removerDisciplina).click();
    AppPage.confirmarDialogo();
    return cy.wait("@removerDisciplina");
  }

  validarGradeVazia() {
    cy.get(d.grade).should("have.text", "Grade curricular ainda não cadastrada.");
  }

  validarDetalheSomenteLeitura() {
    cy.get(d.caixaProfessor).should("not.be.visible");
    cy.get(d.caixaDisciplina).should("not.be.visible");
  }
}

export default new EnsinoInstituicaoPage();
