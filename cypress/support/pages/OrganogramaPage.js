import el from "../elements/InstituicoesElements";
import AppPage from "./AppPage";

function exato(texto) {
  return new RegExp(`^\\s*${texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`);
}

// Organograma: os mesmos métodos servem à aba Organograma da página e ao organograma da atlética
class OrganogramaPage {
  constructor() {
    this.usarOrganogramaDaPagina();
  }

  usarOrganogramaDaPagina() {
    this.o = el.organograma;
    this.jc = el.janelaCargo;
  }

  usarOrganogramaDaAtletica() {
    this.o = el.organogramaAtletica;
    this.jc = el.janelaCargoAtletica;
  }

  // A linha do cargo (título, pessoa e botões), sem os subordinados
  linhaDoCargo(cargo) {
    return cy.contains(`${this.o.arvore} ${this.o.titulo}`, exato(cargo)).closest("div.flex.items-start");
  }

  abrirNovoCargo() {
    cy.get(this.o.adicionar).click();
    cy.get(this.jc.janela).should("be.visible");
    cy.get(this.jc.titulo).should("have.text", "Adicionar cargo");
  }

  abrirEdicaoDoCargo(cargo) {
    this.linhaDoCargo(cargo).find(this.o.editar).click();
    cy.get(this.jc.janela).should("be.visible");
    cy.get(this.jc.titulo).should("have.text", "Editar cargo");
    cy.get(this.jc.cargo).should("have.value", cargo);
  }

  preencherCargo({ cargo, pessoa, superior }) {
    if (cargo !== undefined) {
      cy.get(this.jc.cargo).clear();
      if (cargo) cy.get(this.jc.cargo).type(cargo);
    }
    if (pessoa !== undefined) {
      cy.get(this.jc.pessoa).clear();
      if (pessoa) cy.get(this.jc.pessoa).type(pessoa);
    }
    // A opção mostra "cargo - pessoa" quando o cargo tem alguém
    if (superior) {
      cy.get(this.jc.superior)
        .contains("option", new RegExp(`^${superior.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}( - .*)?$`))
        .invoke("val")
        .then((valor) => cy.get(this.jc.superior).select(valor));
    }
  }

  vincularPessoaAoCargo(nome) {
    cy.get(this.jc.buscaPessoa).type(nome);
    cy.contains(this.jc.resultadoPessoa, nome).click();
    cy.get(this.jc.pessoaEscolhida).should("contain.text", nome);
  }

  opcoesDeSuperior() {
    return cy.get(this.jc.superior).find("option");
  }

  salvarCargo(metodo) {
    cy.intercept({ method: metodo, pathname: this.o.rota }).as("salvarCargo");
    cy.get(this.jc.salvar).click();
    return cy.wait("@salvarCargo");
  }

  salvarCargoSemEnviar() {
    cy.intercept({ method: /POST|PUT/, pathname: /\/org-chart/ }, cy.spy().as("envioDeCargo"));
    cy.get(this.jc.salvar).click();
  }

  validarErroDoCargo(texto) {
    cy.get(this.jc.erro).should("be.visible").and("have.text", texto);
  }

  validarNadaEnviadoDeCargo() {
    cy.get("@envioDeCargo").should("not.have.been.called");
  }

  validarCargo(cargo, pessoa) {
    this.linhaDoCargo(cargo).should("be.visible");
    if (pessoa) this.linhaDoCargo(cargo).find("p").eq(1).should("have.text", pessoa);
  }

  validarCargoAusente(cargo) {
    cy.get(this.o.arvore).find(this.o.titulo).should("not.contain.text", cargo);
  }

  // O subordinado fica dentro do bloco do cargo superior, recuado
  validarSubordinado(cargo, superior) {
    this.linhaDoCargo(cargo)
      .parents("div.rounded-xl.p-3")
      .eq(1)
      .children("div.flex.items-start")
      .find(this.o.titulo)
      .should("have.text", superior);
  }

  validarCargoNoTopo(cargo) {
    this.linhaDoCargo(cargo).parents("div.rounded-xl.p-3").should("have.length", 1);
  }

  excluirCargo(cargo) {
    cy.intercept({ method: "DELETE", pathname: this.o.rota }).as("excluirCargo");
    this.linhaDoCargo(cargo).find(this.o.excluir).click();
    AppPage.confirmarDialogo();
    return cy.wait("@excluirCargo");
  }

  validarOrganogramaVazio() {
    cy.get(this.o.arvore).should("have.text", "Nenhum cargo cadastrado ainda.");
  }

  validarOrganogramaSomenteLeitura() {
    cy.get(this.o.caixaAdicionar).should("not.be.visible");
    cy.get(this.o.arvore).find(this.o.editar).should("not.exist");
    cy.get(this.o.arvore).find(this.o.excluir).should("not.exist");
  }
}

export default new OrganogramaPage();