import { Before, Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import EnsalamentoPage from "../pages/EnsalamentoPage";
import { RECRUTADORA, recrutadora, recrutadoraCriaInstituicao } from "../api/VagasApi";
import {
  EU,
  criarAgendamentoComo,
  criarCampusComo,
  criarHorarioComo,
  criarSalaComo,
  minhaGrade,
  preencherAulaComo,
} from "../api/InstituicoesApi";

// Aba Ensalamento: grade de aulas fixas por sala e agendamentos do mês
const SEM_LOG = { log: false };
const ENSINO = "Ensino superior";
const MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

// Ids do que foi criado pela API no cenário (campus, salas e horários pelo nome)
const estado = { campus: {}, salas: {}, primeiraSala: null, horarios: {} };

Before(() => {
  estado.campus = {};
  estado.salas = {};
  estado.primeiraSala = null;
  estado.horarios = {};
});

// deslocamento 0 = mês atual, 1 = seguinte...
function mes(deslocamento = 0) {
  const hoje = new Date();
  const data = new Date(hoje.getFullYear(), hoje.getMonth() + deslocamento, 1);
  return {
    valor: `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, "0")}`,
    texto: `${MESES[data.getMonth()]} de ${data.getFullYear()}`,
  };
}

function idDaMinhaInstituicao() {
  return cy.get("@minhaInstituicao", SEM_LOG).its("id", SEM_LOG);
}

function horarioDasSete() {
  const rotulos = [];
  for (let hora = 7; hora < 23; hora++) {
    rotulos.push(`${String(hora).padStart(2, "0")}:00 - ${String(hora + 1).padStart(2, "0")}:00`);
  }
  return rotulos;
}

function criarHorarios(quem, idInstituicao, rotulos) {
  rotulos.forEach((rotulo) =>
    criarHorarioComo(quem, idInstituicao, rotulo).then((horario) => {
      estado.horarios[rotulo] = horario.id;
    })
  );
}

// ---------- Preparação ----------
Given("que a minha instituição tem a sala {string} no campus {string}", (sala, campus) => {
  const criarSala = (id, idCampus) =>
    criarSalaComo(EU, id, { nome: sala, idCampus }).then(({ id: idSala }) => {
      estado.salas[sala] = idSala;
      estado.primeiraSala = estado.primeiraSala ?? idSala;
    });
  idDaMinhaInstituicao().then((id) => {
    if (estado.campus[campus]) {
      criarSala(id, estado.campus[campus]);
      return;
    }
    criarCampusComo(EU, id, campus).then(({ id: idCampus }) => {
      estado.campus[campus] = idCampus;
      criarSala(id, idCampus);
    });
  });
});

Given("que a grade tem os horários {string} e {string}", (primeiro, segundo) => {
  idDaMinhaInstituicao().then((id) => criarHorarios(EU, id, [primeiro, segundo]));
});

Given("que a grade tem todos os horários das 07h às 23h", () => {
  idDaMinhaInstituicao().then((id) => criarHorarios(EU, id, horarioDasSete()));
});

// A aula vai na primeira sala criada no cenário
Given("que a sala tem a aula {string} às {string} de {string}", (conteudo, horario, dia) => {
  idDaMinhaInstituicao().then((id) =>
    preencherAulaComo(EU, id, { idHorario: estado.horarios[horario], dia, conteudo, idSala: estado.primeiraSala })
  );
});

Given("que a minha instituição tem o agendamento {string} neste mês", (titulo) => {
  idDaMinhaInstituicao().then((id) =>
    criarAgendamentoComo(EU, id, { mes: mes().valor, dia: "Terça-feira", horario: "19:00 - 21:00", titulo })
  );
});

Given(
  "que outra pessoa monta a grade da instituição de ensino {string} com a aula {string} na {string}",
  (nome, aula, sala) => {
    recrutadora().then((pessoa) => cy.wrap(pessoa, SEM_LOG).as("pessoa"));
    recrutadoraCriaInstituicao(nome, { setor: ENSINO }).then((instituicao) => {
      cy.wrap(instituicao, SEM_LOG).as("instituicaoDaOutraPessoa");
      criarCampusComo(RECRUTADORA, instituicao.id, "Campus Centro").then((campus) =>
        criarSalaComo(RECRUTADORA, instituicao.id, { nome: sala, idCampus: campus.id }).then((salaCriada) =>
          criarHorarioComo(RECRUTADORA, instituicao.id, "07:00 - 08:00").then((horario) =>
            preencherAulaComo(RECRUTADORA, instituicao.id, {
              idHorario: horario.id,
              dia: "Segunda-feira",
              conteudo: aula,
              idSala: salaCriada.id,
            })
          )
        )
      );
    });
  }
);

Given("que a outra pessoa tem o agendamento {string} neste mês", (titulo) => {
  cy.get("@instituicaoDaOutraPessoa", SEM_LOG).then(({ id }) =>
    criarAgendamentoComo(RECRUTADORA, id, { mes: mes().valor, dia: "Quarta-feira", horario: "08:00 - 12:00", titulo })
  );
});

// ---------- Campus e salas pelas abas ----------
Then("devo ver na barra de campus o aviso {string}", (texto) => {
  cy.get("#institutionScheduleCampusTabs").should("contain.text", texto);
});

When("adiciono pela barra o campus {string}", (nome) => {
  EnsalamentoPage.adicionarCampusPelaAba(nome).its("response.statusCode").should("be.oneOf", [200, 201]);
});

When("adiciono pela barra a sala {string}", (nome) => {
  EnsalamentoPage.adicionarSalaPelaAba(nome).its("response.statusCode").should("be.oneOf", [200, 201]);
});

Then("o campus {string} deve estar selecionado na grade", (nome) => {
  EnsalamentoPage.validarAbaDeCampusAtiva(nome);
});

Then("a sala {string} deve estar selecionada na grade", (nome) => {
  EnsalamentoPage.validarAbaDeSalaAtiva(nome);
});

When("escolho a sala {string} na grade", (nome) => {
  cy.contains('[data-cy="switch-institution-schedule-room"]', nome).click();
  EnsalamentoPage.validarAbaDeSalaAtiva(nome);
});

Then("devo ver na barra de salas o aviso {string}", (texto) => {
  EnsalamentoPage.validarAvisoSemSala(texto);
});

Then("a grade deve mostrar {string}", (texto) => {
  EnsalamentoPage.validarTextoDaGrade(texto);
});

Then("o cabeçalho da grade deve mostrar a sala {string} do {string}", (sala, campus) => {
  EnsalamentoPage.validarCabecalhoDaSala(sala, campus);
});

// ---------- Horários ----------
When("gero os horários das 07h às 23h", () => {
  EnsalamentoPage.gerarHorarios();
});

Then("nenhum horário deve ter sido criado", () => {
  EnsalamentoPage.validarHorariosCriados(0);
});

Then("a grade deve ter {int} horários", (quantidade) => {
  EnsalamentoPage.validarQuantidadeDeHorarios(quantidade);
});

Then("o primeiro horário deve ser {string}", (rotulo) => {
  EnsalamentoPage.validarHorarioNaPosicao(1, rotulo);
});

Then("o último horário deve ser {string}", (rotulo) => {
  EnsalamentoPage.validarUltimoHorario(rotulo);
});

When("renomeio o horário {string} para {string}", (rotulo, novo) => {
  EnsalamentoPage.renomearHorario(rotulo, novo).its("response.statusCode").should("eq", 200);
});

When("removo o horário {string}", (rotulo) => {
  EnsalamentoPage.removerHorario(rotulo).its("response.statusCode").should("eq", 200);
});

Then("devo ver o horário {string}", (rotulo) => {
  EnsalamentoPage.validarHorario(rotulo);
});

Then("não devo ver o horário {string}", (rotulo) => {
  EnsalamentoPage.validarHorarioAusente(rotulo);
});

Then("a grade da minha instituição não deve ter mais aulas", () => {
  idDaMinhaInstituicao().then((id) => minhaGrade(id).its("entries", SEM_LOG).should("have.length", 0));
});

// ---------- Aulas ----------
When("abro a aula de {string} às {string}", (dia, horario) => {
  EnsalamentoPage.abrirCelula(horario, dia);
});

Then("a janela da aula deve ter o título {string}", (titulo) => {
  EnsalamentoPage.validarTituloDaJanelaDeAula(titulo);
});

When("preencho a aula {string} com a cor {string} e salvo", (conteudo, cor) => {
  EnsalamentoPage.preencherAula(conteudo, cor);
  EnsalamentoPage.salvarAula().its("response.statusCode").should("eq", 200);
});

Then("devo ver a aula {string} às {string} de {string} com a cor {string}", (conteudo, horario, dia, cor) => {
  EnsalamentoPage.validarAula(horario, dia, conteudo, cor);
});

Then("devo ver a aula {string} às {string} de {string}", (conteudo, horario, dia) => {
  EnsalamentoPage.validarAula(horario, dia, conteudo);
});

Then("a aula de {string} às {string} deve estar vazia", (dia, horario) => {
  EnsalamentoPage.validarAula(horario, dia, "");
});

When("clico no horário {string}", (rotulo) => {
  EnsalamentoPage.linha(rotulo).find("td span").first().click();
});

Then("o horário {string} não deve virar um campo de edição", (rotulo) => {
  cy.get("#institutionScheduleGrid").find("input").should("not.exist");
  EnsalamentoPage.validarHorario(rotulo);
});

Then("não devo ver as opções de editar a grade", () => {
  EnsalamentoPage.validarGradeSomenteLeitura();
});

// ---------- Agendamentos ----------
When("abro os {string}", (nome) => {
  EnsalamentoPage.abrirSubvisao(nome);
});

Then("devo ver o mês atual", () => {
  EnsalamentoPage.validarMes(mes().texto);
});

Then("devo ver o mês seguinte", () => {
  EnsalamentoPage.validarMes(mes(1).texto);
});

When("vou para o mês seguinte", () => {
  EnsalamentoPage.mudarMes("seguinte").its("request.url").should("contain", `month=${mes(1).valor}`);
});

When("volto para o mês anterior", () => {
  EnsalamentoPage.mudarMes("anterior").its("request.url").should("contain", `month=${mes().valor}`);
});

Then("a lista de agendamentos deve estar vazia", () => {
  EnsalamentoPage.validarSemAgendamentos();
});

When("adiciono o agendamento:", (tabela) => {
  EnsalamentoPage.abrirNovoAgendamento();
  EnsalamentoPage.validarTituloDaJanelaDeAgendamento("Adicionar agendamento");
  EnsalamentoPage.preencherAgendamento(tabela.rowsHash());
  EnsalamentoPage.salvarAgendamento("POST").then(({ request, response }) => {
    expect(response.statusCode, "status").to.be.oneOf([200, 201]);
    expect(request.body.month, "mês do agendamento").to.eq(mes().valor);
  });
});

When("tento adicionar o agendamento:", (tabela) => {
  EnsalamentoPage.abrirNovoAgendamento();
  EnsalamentoPage.preencherAgendamento(tabela.rowsHash());
  EnsalamentoPage.salvarAgendamentoSemEnviar();
});

Then("devo ver o erro do agendamento {string}", (texto) => {
  EnsalamentoPage.validarErroDoAgendamento(texto);
});

Then("nenhum agendamento deve ter sido enviado", () => {
  EnsalamentoPage.validarNadaEnviadoDeAgendamento();
});

When("edito o agendamento {string} mudando:", (titulo, tabela) => {
  EnsalamentoPage.abrirEdicaoDoAgendamento(titulo);
  EnsalamentoPage.validarTituloDaJanelaDeAgendamento("Editar agendamento");
  EnsalamentoPage.preencherAgendamento(tabela.rowsHash());
  EnsalamentoPage.salvarAgendamento("PUT").its("response.statusCode").should("eq", 200);
});

// Textos separados por " | "
Then("devo ver o agendamento {string} com {string}", (titulo, textos) => {
  EnsalamentoPage.validarAgendamento(titulo, textos.split(" | "));
});

Then("devo ver o agendamento {string}", (titulo) => {
  EnsalamentoPage.validarAgendamento(titulo);
});

Then("não devo ver o agendamento {string}", (titulo) => {
  cy.get("#institutionScheduleBookingsList").should("not.contain.text", titulo);
});

When("removo o agendamento {string}", (titulo) => {
  EnsalamentoPage.removerAgendamento(titulo).its("response.statusCode").should("eq", 200);
});

Then("não devo ver as opções de editar os agendamentos", () => {
  EnsalamentoPage.validarAgendamentosSomenteLeitura();
});
