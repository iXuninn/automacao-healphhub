import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import InstituicoesPage from "../pages/InstituicoesPage";
import EnsinoInstituicaoPage from "../pages/EnsinoInstituicaoPage";
import { criarMinhaInstituicao, recrutadora, recrutadoraCriaInstituicao } from "../api/VagasApi";
import { criarCampus, criarCurso, meusCampus, minhasSalas, recrutadoraCriaCurso } from "../api/InstituicoesApi";

// Páginas de ensino: campus e salas (aba Ensalamento), cursos com professores e grade (aba Cursos)
const SEM_LOG = { log: false };
const ENSINO = "Ensino superior";

function idDaMinhaInstituicao() {
  return cy.get("@minhaInstituicao", SEM_LOG).its("id", SEM_LOG);
}

// ---------- Preparação ----------
Given("que administro a instituição de ensino {string}", (nome) => {
  criarMinhaInstituicao(nome, { setor: ENSINO }).then((instituicao) => cy.wrap(instituicao, SEM_LOG).as("minhaInstituicao"));
});

Given("que a minha instituição tem o campus {string}", (nome) => {
  idDaMinhaInstituicao().then((id) => criarCampus(id, nome));
});

Given("que a minha instituição tem o curso {string}", (nome) => {
  idDaMinhaInstituicao().then((id) => criarCurso(id, { nome }));
});

Given("que outra pessoa administra a instituição de ensino {string} com o curso {string}", (instituicao, curso) => {
  recrutadora().then((pessoa) => cy.wrap(pessoa, SEM_LOG).as("pessoa"));
  recrutadoraCriaInstituicao(instituicao, { setor: ENSINO }).then(({ id }) => recrutadoraCriaCurso(id, { nome: curso }));
});

// ---------- Abrir ----------
When("abro a aba {string} da minha instituição {string}", (aba, nome) => {
  InstituicoesPage.abrirTela();
  InstituicoesPage.abrirPagina(nome);
  InstituicoesPage.abrirAbaDaPagina(aba);
});

When("abro a aba {string} da página", (aba) => {
  InstituicoesPage.abrirAbaDaPagina(aba);
});

// ---------- Campus ----------
When("adiciono o campus {string}", (nome) => {
  EnsinoInstituicaoPage.adicionarCampus(nome).its("response.statusCode").should("be.oneOf", [200, 201]);
});

When("tento adicionar um campus sem nome", () => {
  EnsinoInstituicaoPage.adicionarCampusSemNome();
});

Then("nenhum campus deve ter sido enviado", () => {
  EnsinoInstituicaoPage.validarNadaEnviadoDeCampus();
});

Then("devo ver o campus {string}", (nome) => {
  EnsinoInstituicaoPage.validarCampus(nome);
});

When("removo o campus {string}", (nome) => {
  EnsinoInstituicaoPage.removerCampus(nome).its("response.statusCode").should("eq", 200);
});

Then("a lista de campus deve estar vazia", () => {
  EnsinoInstituicaoPage.validarListaDeCampusVazia();
});

Then("o campus {string} deve aparecer na escolha de campus da sala", (nome) => {
  EnsinoInstituicaoPage.validarCampusNaEscolhaDaSala(nome);
});

// ---------- Salas ----------
When("adiciono a sala:", (tabela) => {
  EnsinoInstituicaoPage.adicionarSala(tabela.rowsHash()).its("response.statusCode").should("be.oneOf", [200, 201]);
});

Then("devo ver a sala {string}", (nome) => {
  EnsinoInstituicaoPage.validarSala(nome);
});

Then("a sala {string} deve estar no campus {string} com capacidade {int}", (nome, nomeCampus, capacidade) => {
  idDaMinhaInstituicao().then((id) =>
    meusCampus(id).then((campi) =>
      minhasSalas(id).then((salas) => {
        const encontrada = salas.find((item) => item.name === nome);
        expect(encontrada, `sala ${nome}`).to.exist;
        expect(encontrada.campus_id, "campus").to.eq(campi.find((item) => item.name === nomeCampus)?.id);
        expect(encontrada.capacity, "capacidade").to.eq(capacidade);
      })
    )
  );
});

When("removo a sala {string}", (nome) => {
  EnsinoInstituicaoPage.removerSala(nome).its("response.statusCode").should("eq", 200);
});

Then("a lista de salas deve estar vazia", () => {
  EnsinoInstituicaoPage.validarListaDeSalasVazia();
});

Then("não devo ver as opções de cadastrar campus e salas", () => {
  EnsinoInstituicaoPage.validarSemGestaoDoEnsalamento();
});

// ---------- Cursos ----------
When("adiciono o curso:", (tabela) => {
  EnsinoInstituicaoPage.abrirNovoCurso();
  EnsinoInstituicaoPage.validarTituloDaJanela("Adicionar curso");
  EnsinoInstituicaoPage.preencherCurso(tabela.rowsHash());
  EnsinoInstituicaoPage.salvarCurso("POST").its("response.statusCode").should("be.oneOf", [200, 201]);
});

When("tento adicionar o curso:", (tabela) => {
  EnsinoInstituicaoPage.abrirNovoCurso();
  EnsinoInstituicaoPage.preencherCurso(tabela.rowsHash());
  EnsinoInstituicaoPage.salvarCursoSemEnviar();
});

Then("devo ver o erro do curso {string}", (texto) => {
  EnsinoInstituicaoPage.validarErroDoCurso(texto);
});

Then("nenhum curso deve ter sido enviado", () => {
  EnsinoInstituicaoPage.validarNadaEnviadoDeCurso();
});

// Textos separados por " | "
Then("devo ver o curso {string} com {string}", (nome, textos) => {
  EnsinoInstituicaoPage.validarCurso(nome, textos.split(" | "));
});

Then("devo ver o curso {string}", (nome) => {
  EnsinoInstituicaoPage.validarCurso(nome);
});

When("edito o curso {string} mudando:", (nome, tabela) => {
  EnsinoInstituicaoPage.abrirEdicaoDoCurso(nome);
  EnsinoInstituicaoPage.validarTituloDaJanela("Editar curso");
  EnsinoInstituicaoPage.preencherCurso(tabela.rowsHash());
  EnsinoInstituicaoPage.salvarCurso("PUT").its("response.statusCode").should("eq", 200);
});

Then("não devo ver o curso {string}", (nome) => {
  EnsinoInstituicaoPage.validarCursoAusente(nome);
});

When("excluo o curso {string}", (nome) => {
  EnsinoInstituicaoPage.excluirCurso(nome).its("response.statusCode").should("eq", 200);
});

Then("a lista de cursos deve estar vazia", () => {
  EnsinoInstituicaoPage.validarListaDeCursosVazia();
});

Then("não devo ver as opções de cadastrar e editar cursos", () => {
  EnsinoInstituicaoPage.validarSemGestaoDeCursos();
});

// ---------- Detalhe do curso ----------
When("abro o curso {string}", (nome) => {
  EnsinoInstituicaoPage.abrirDetalhe(nome);
});

When("adiciono o professor {string} da disciplina {string}", (nome, disciplina) => {
  EnsinoInstituicaoPage.adicionarProfessor({ nome, disciplina }).its("response.statusCode").should("be.oneOf", [200, 201]);
});

When("adiciono como professor o perfil da outra pessoa", () => {
  cy.get("@pessoa", SEM_LOG).then(({ nome }) => {
    EnsinoInstituicaoPage.vincularPerfilDoProfessor(nome);
    EnsinoInstituicaoPage.confirmarProfessor().its("response.statusCode").should("be.oneOf", [200, 201]);
  });
});

When("tento adicionar um professor sem nome", () => {
  EnsinoInstituicaoPage.adicionarProfessorSemNome();
});

Then("nenhum professor deve ter sido enviado", () => {
  EnsinoInstituicaoPage.validarNadaEnviadoDeProfessor();
});

Then("devo ver o professor {string}", (texto) => {
  EnsinoInstituicaoPage.validarProfessor(texto);
});

Then("devo ver a outra pessoa como professora com o perfil vinculado", () => {
  cy.get("@pessoa", SEM_LOG).then(({ nome }) => EnsinoInstituicaoPage.validarProfessor(nome, { vinculado: true }));
});

When("removo o professor {string}", (nome) => {
  EnsinoInstituicaoPage.removerProfessor(nome).its("response.statusCode").should("eq", 200);
});

Then("o curso deve ficar sem professores", () => {
  EnsinoInstituicaoPage.validarSemProfessores();
});

When("adiciono a disciplina {string} no semestre {string} com carga {string}", (nome, semestre, carga) => {
  EnsinoInstituicaoPage.adicionarDisciplina({ nome, semestre, carga });
  EnsinoInstituicaoPage.esperarDisciplina().its("response.statusCode").should("be.oneOf", [200, 201]);
});

When("tento adicionar a disciplina {string} sem informar o semestre", (nome) => {
  EnsinoInstituicaoPage.adicionarDisciplina({ nome });
});

Then("nenhuma disciplina deve ter sido enviada", () => {
  EnsinoInstituicaoPage.validarNadaEnviadoDeDisciplina();
});

Then("devo ver na grade o {string} com a disciplina {string} de {string}", (semestre, nome, carga) => {
  EnsinoInstituicaoPage.validarDisciplina(semestre, nome, carga);
});

When("removo a disciplina {string}", (nome) => {
  EnsinoInstituicaoPage.removerDisciplina(nome).its("response.statusCode").should("eq", 200);
});

Then("a grade curricular deve ficar vazia", () => {
  EnsinoInstituicaoPage.validarGradeVazia();
});

Then("não devo ver as opções de cadastrar professores e disciplinas", () => {
  EnsinoInstituicaoPage.validarDetalheSomenteLeitura();
});
