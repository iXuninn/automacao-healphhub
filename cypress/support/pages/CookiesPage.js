import { CookiesElements as el } from "../elements/CookiesElements";

class CookiesPage {
  validarBannerVisivel() {
    cy.get(el.banner).should("be.visible");
    cy.get(el.botaoAceitar).should("be.visible").and("have.text", "Aceitar cookies");
    cy.get(el.botaoRecusarNaoEssenciais)
      .should("be.visible")
      .and("have.text", "Recusar não essenciais");
  }

  validarBannerOculto() {
    cy.get(el.banner).should("not.be.visible");
  }

  aceitar() {
    cy.get(el.botaoAceitar).click();
  }

  recusarNaoEssenciais() {
    cy.get(el.botaoRecusarNaoEssenciais).click();
  }
}

export default new CookiesPage();
