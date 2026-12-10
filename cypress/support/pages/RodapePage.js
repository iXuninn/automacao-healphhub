import { RodapeElements as el } from "../elements/RodapeElements";

class RodapePage {
  validarLink(texto, destino) {
    cy.get(el.rodape)
      .contains("a", texto)
      .should("be.visible")
      .and("have.attr", "href", destino);
  }

  validarPaginaDisponivel(destino) {
    cy.request(destino).its("status").should("eq", 200);
  }

  clicarLink(texto) {
    cy.get(el.rodape).contains("a", texto).click();
  }

  validarUrl(destino) {
    cy.location("pathname").should("eq", destino);
  }
}

export default new RodapePage();
