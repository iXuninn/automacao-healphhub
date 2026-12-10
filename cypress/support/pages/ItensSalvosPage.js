import { ItensSalvosElements as el } from "../elements/ItensSalvosElements";

// Ícone cheio (fa-solid) = salvo · contorno (fa-regular) = não salvo
function validarIcone(seletor, salvo) {
  cy.get(seletor).find("i").should("have.class", salvo ? "fa-solid" : "fa-regular");
}

class ItensSalvosPage {
  // Clica no botão de salvar da publicação dentro de "escopo" (feed ou tela de itens salvos)
  alternarSalvoDaPublicacao(id, escopo = "#view-inicio") {
    // Salvar = POST /saved-items · remover = DELETE /saved-items/post/:id
    cy.intercept("POST", "**/api/web/saved-items").as("alternarSalvo");
    cy.intercept("DELETE", "**/api/web/saved-items/**").as("alternarSalvo");
    cy.get(escopo).find(el.botaoSalvar("post", id)).click();
    cy.wait("@alternarSalvo").its("response.statusCode").should("be.oneOf", [200, 201]);
  }

  validarPublicacaoSalvaNoFeed(id, salvo) {
    validarIcone(`#view-inicio ${el.botaoSalvar("post", id)}`, salvo);
  }

  validarTelaAberta() {
    cy.get(el.tela).should("be.visible").and("contain", "Itens salvos");
  }

  abrirAba(nome) {
    const seletor = el.abas[nome];
    if (!seletor) throw new Error(`Aba desconhecida: "${nome}". Opções: ${Object.keys(el.abas).join(", ")}`);
    cy.get(seletor).click();
    cy.get(seletor).should("have.class", "text-white");
  }

  validarPublicacaoNaLista(id) {
    cy.get(el.publicacaoNaLista(id)).should("be.visible");
    validarIcone(el.publicacaoNaLista(id) + " " + el.botaoSalvar("post", id), true);
  }

  validarPublicacaoDesmarcadaNaLista(id) {
    validarIcone(el.publicacaoNaLista(id) + " " + el.botaoSalvar("post", id), false);
  }

  validarPublicacaoForaDaLista(id) {
    cy.get(el.lista).should("be.visible");
    cy.get(el.publicacaoNaLista(id)).should("not.exist");
  }
}

export default new ItensSalvosPage();
