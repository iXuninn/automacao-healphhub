import { AjudaElements as el } from "../elements/AjudaElements";

// Página "Ajuda e Suporte" (menu do usuário) e as três janelas que ela abre.
// O relato vai para POST /api/web/contact, que só grava a mensagem no banco (não envia e-mail).
// Toda mensagem enviada pelos testes começa com PREFIXO_DO_RELATO, para a limpeza achá-la.
export const PREFIXO_DO_RELATO = "[Automação]";

function janela(nome) {
  const dados = el.janelas[nome];
  if (!dados) throw new Error(`Janela desconhecida: "${nome}". Opções: ${Object.keys(el.janelas).join(", ")}`);
  return dados;
}

class AjudaPage {
  validarTelaAberta() {
    cy.get(el.tela).should("be.visible").and("contain", "Ajuda e Suporte");
  }

  validarCartoes(nomes) {
    cy.get(el.cartoes).then(($titulos) => {
      expect([...$titulos].map((titulo) => titulo.innerText.trim())).to.deep.equal(nomes);
    });
  }

  // Os links abrem em outra aba (target=_blank): confere o endereço e que a página existe
  validarLinksLegais(enderecos) {
    cy.get(el.linksLegais).then(($links) => {
      expect([...$links].map((link) => link.getAttribute("href"))).to.deep.equal(enderecos);
    });
    enderecos.forEach((endereco) => cy.request(endereco).its("status").should("eq", 200));
  }

  voltarAoInicio() {
    cy.get(el.voltarAoInicio).click();
  }

  validarTelaFechada() {
    cy.get(el.tela).should("not.be.visible");
  }

  abrirCartao(nome) {
    cy.contains(el.cartoes, nome).click();
    cy.get(janela(nome).janela).should("be.visible");
  }

  validarTitulosDaJanela(nome, titulos) {
    cy.get(janela(nome).titulos).should("have.length.at.least", titulos.length);
    titulos.forEach((titulo) => cy.contains(janela(nome).titulos, titulo).should("exist"));
  }

  fecharJanela(nome, { peloRodape = false } = {}) {
    const dados = janela(nome);
    const botao = peloRodape ? dados.fecharRodape : dados.fechar;
    cy.get(botao).scrollIntoView();
    cy.get(botao).click();
    cy.get(dados.janela).should("not.be.visible");
  }

  // ---------- Relatar um problema ----------
  preencherRelato(tipo, mensagem) {
    cy.get(el.relato.tipo).select(tipo);
    cy.get(el.relato.mensagem).clear();
    if (mensagem) cy.get(el.relato.mensagem).type(mensagem, { delay: 0 });
  }

  enviarRelato() {
    cy.intercept("POST", "**/api/web/contact").as("relato");
    cy.get(el.relato.enviar).click();
  }

  validarRelatoEnviado(tipo, mensagem) {
    cy.wait("@relato").then(({ request, response }) => {
      expect(response.statusCode).to.eq(201);
      expect(request.body.subject).to.eq(tipo);
      expect(request.body.message).to.eq(mensagem);
      cy.window({ log: false }).then((win) => {
        const conta = JSON.parse(win.localStorage.getItem("healphhub_user"));
        expect(request.body.email).to.eq(conta.email);
        expect(request.body.name).to.eq(conta.name);
      });
    });
    cy.get(el.relato.sucesso).should("be.visible").and("contain", "Relato enviado!");
    cy.get(el.relato.formulario).should("not.be.visible");
  }

  validarErroDoRelato(mensagem) {
    cy.get(el.relato.erro).should("be.visible").and("have.text", mensagem);
  }

  fecharSucessoDoRelato() {
    cy.get(el.relato.fecharSucesso).click();
    cy.get(janela("Relatar um Problema").janela).should("not.be.visible");
  }

  validarRelatoEmBranco() {
    cy.get(el.relato.formulario).should("be.visible");
    cy.get(el.relato.sucesso).should("not.be.visible");
    cy.get(el.relato.mensagem).should("have.value", "");
    cy.get(el.relato.erro).should("not.be.visible");
  }
}

export default new AjudaPage();
