import { Before, Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import OrganogramaPage from "../pages/OrganogramaPage";
import { RECRUTADORA, recrutadoraCriaInstituicao } from "../api/VagasApi";
import { EU, criarCargoComo, meuOrganograma } from "../api/InstituicoesApi";

// Organograma da página da instituição: cargos, pessoas e a quem cada cargo responde
const SEM_LOG = { log: false };

function idDaMinhaInstituicao() {
  return cy.get("@minhaInstituicao", SEM_LOG).its("id", SEM_LOG);
}

// Cargos criados pela API no cenário (título → id), para montar os subordinados
let cargos = {};
Before(() => {
  cargos = {};
  // A atlética troca o organograma em uso; cada cenário começa pelo da página
  OrganogramaPage.usarOrganogramaDaPagina();
});

function criarMeuCargo(cargo, superior) {
  idDaMinhaInstituicao().then((id) =>
    criarCargoComo(EU, id, { cargo, idSuperior: superior ? cargos[superior] : null }).then((node) => {
      cargos[node.role_title] = node.id;
    })
  );
}

// ---------- Preparação ----------
Given("que o organograma da minha instituição tem o cargo {string}", (cargo) => {
  criarMeuCargo(cargo);
});

Given("que o cargo {string} reporta a {string}", (cargo, superior) => {
  criarMeuCargo(cargo, superior);
});

Given(
  "que outra pessoa administra o hospital {string} com o cargo {string} ocupado por {string}",
  (nome, cargo, pessoa) => {
    recrutadoraCriaInstituicao(nome).then(({ id }) => criarCargoComo(RECRUTADORA, id, { cargo, pessoa }));
  }
);

// ---------- Adicionar e editar ----------
When("adiciono ao organograma o cargo {string} ocupado por {string}", (cargo, pessoa) => {
  OrganogramaPage.abrirNovoCargo();
  OrganogramaPage.preencherCargo({ cargo, pessoa });
  OrganogramaPage.salvarCargo("POST").its("response.statusCode").should("eq", 201);
});

When("adiciono ao organograma o cargo {string} que reporta a {string}", (cargo, superior) => {
  OrganogramaPage.abrirNovoCargo();
  OrganogramaPage.preencherCargo({ cargo, superior });
  OrganogramaPage.salvarCargo("POST").its("response.statusCode").should("eq", 201);
});

When("adiciono ao organograma o cargo {string} com o perfil da outra pessoa", (cargo) => {
  cy.get("@pessoa", SEM_LOG).then(({ nome, id }) => {
    OrganogramaPage.abrirNovoCargo();
    OrganogramaPage.preencherCargo({ cargo });
    OrganogramaPage.vincularPessoaAoCargo(nome);
    OrganogramaPage.salvarCargo("POST").then(({ request, response }) => {
      expect(response.statusCode).to.eq(201);
      expect(request.body.personUserId, "perfil vinculado").to.eq(id);
    });
  });
});

When("tento adicionar ao organograma um cargo sem nome, ocupado por {string}", (pessoa) => {
  OrganogramaPage.abrirNovoCargo();
  OrganogramaPage.preencherCargo({ pessoa });
  OrganogramaPage.salvarCargoSemEnviar();
});

Then("devo ver o erro do cargo {string}", (texto) => {
  OrganogramaPage.validarErroDoCargo(texto);
});

Then("nenhum cargo deve ter sido enviado", () => {
  OrganogramaPage.validarNadaEnviadoDeCargo();
});

When("edito o cargo {string} para {string} ocupado por {string}", (antigo, cargo, pessoa) => {
  OrganogramaPage.abrirEdicaoDoCargo(antigo);
  OrganogramaPage.preencherCargo({ cargo, pessoa });
  OrganogramaPage.salvarCargo("PUT").its("response.statusCode").should("eq", 200);
});

When("abro a edição do cargo {string}", (cargo) => {
  OrganogramaPage.abrirEdicaoDoCargo(cargo);
});

When("excluo do organograma o cargo {string}", (cargo) => {
  OrganogramaPage.excluirCargo(cargo).its("response.statusCode").should("eq", 200);
});

// ---------- Validações ----------
Then("devo ver no organograma o cargo {string} ocupado por {string}", (cargo, pessoa) => {
  OrganogramaPage.validarCargo(cargo, pessoa);
});

Then("devo ver a outra pessoa no cargo {string}", (cargo) => {
  cy.get("@pessoa", SEM_LOG).then(({ nome }) => OrganogramaPage.validarCargo(cargo, nome));
});

Then("não devo ver no organograma o cargo {string}", (cargo) => {
  OrganogramaPage.validarCargoAusente(cargo);
});

Then("o cargo {string} deve estar no topo do organograma", (cargo) => {
  OrganogramaPage.validarCargoNoTopo(cargo);
});

Then("o cargo {string} deve aparecer abaixo de {string}", (cargo, superior) => {
  OrganogramaPage.validarSubordinado(cargo, superior);
});

Then("o organograma deve estar vazio", () => {
  OrganogramaPage.validarOrganogramaVazio();
});

Then("o organograma da minha instituição não deve ter nenhum cargo", () => {
  idDaMinhaInstituicao().then((id) => meuOrganograma(id).should("have.length", 0));
});

// Ao editar, o próprio cargo e quem está abaixo dele não aparecem em "Reporta a"
Then("as opções de {string} devem ser {string} e {string}", (_campo, primeira, segunda) => {
  OrganogramaPage.opcoesDeSuperior().then((opcoes) => {
    const cargos = [...opcoes].slice(1).map((opcao) => opcao.textContent.split(" - ")[0].trim());
    expect(cargos).to.have.members([primeira, segunda]);
  });
});

Then("não devo poder editar o organograma", () => {
  OrganogramaPage.validarOrganogramaSomenteLeitura();
});
