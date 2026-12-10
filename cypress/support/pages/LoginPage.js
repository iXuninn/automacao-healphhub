import { LoginElements as el } from "../elements/LoginElements";

class LoginPage {
  validarTelaLogin() {
    cy.get(el.visaoLogin).should("be.visible");
    cy.get(el.campoEmail).should("be.visible").and("have.attr", "placeholder", "Insira seu email");
    cy.get(el.campoSenha).should("be.visible").and("have.attr", "type", "password");
    cy.get(el.botaoEntrar).should("be.visible").and("have.text", "Entrar");
    cy.get(el.linkCriarConta).should("be.visible").and("have.text", "Criar conta");
    cy.get(el.botaoGoogle).should("be.visible").and("contain.text", "Continuar com Google");
    cy.get(el.botaoLinkedin).should("be.visible").and("contain.text", "Continuar com LinkedIn");
  }

  preencherEmail(email) {
    cy.get(el.campoEmail).clear();
    if (email) cy.get(el.campoEmail).type(email);
  }

  preencherSenha(senha) {
    cy.get(el.campoSenha).clear();
    if (senha) cy.get(el.campoSenha).type(senha, { log: false });
  }

  clicarEntrar() {
    cy.get(el.botaoEntrar).should("be.enabled").click();
  }

  alternarVisibilidadeSenha() {
    cy.get(el.botaoMostrarSenha).click();
  }

  validarTipoCampoSenha(tipo) {
    cy.get(el.campoSenha).should("have.attr", "type", tipo);
  }

  clicarCriarConta() {
    cy.get(el.linkCriarConta).click();
  }

  clicarLoginSocial(provedor) {
    const botao = provedor === "Google" ? el.botaoGoogle : el.botaoLinkedin;
    // Sem decisão sobre cookies, o banner (fixed, z-80) cobre os botões sociais em telas menores.
    // O force garante o clique para validar a regra de bloqueio do próprio botão.
    cy.get(botao).click({ force: true });
  }

  validarRequisicaoLogin(email) {
    cy.wait("@login").its("request.body").should((body) => {
      expect(body).to.have.property("email", email);
      expect(body).to.have.property("password");
    });
  }

  // ---------- 2FA ----------
  validarTela2FA() {
    cy.get(el.visao2FA).should("be.visible");
    cy.get(el.visaoLogin).should("not.be.visible");
    cy.get(el.campoCodigo2FA).should("be.visible").and("have.attr", "maxlength", "6");
  }

  preencherCodigo2FA(codigo) {
    cy.get(el.campoCodigo2FA).clear();
    if (codigo) cy.get(el.campoCodigo2FA).type(codigo);
  }

  confirmarCodigo2FA() {
    cy.get(el.botaoConfirmar2FA).click();
  }

  voltarAoLogin() {
    cy.get(el.botaoVoltarAoLogin).click();
  }
}

export default new LoginPage();
