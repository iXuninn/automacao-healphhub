import { ComumElements as el } from "../elements/ComumElements";

const CHAVE_COOKIES = "healphhub_cookie_consent";
const CHAVE_IDIOMA = "hh_lang";

class ComumPage {
  /**
   * Acessa a página inicial (autenticação).
   * @param {string|null} consentimento "accepted" | "essential_only" | null (sem decisão sobre cookies)
   */
  acessar(consentimento = "accepted") {
    cy.visit("/", {
      onBeforeLoad(win) {
        win.localStorage.setItem(CHAVE_IDIOMA, "pt");
        if (consentimento) {
          win.localStorage.setItem(
            CHAVE_COOKIES,
            JSON.stringify({ choice: consentimento, at: new Date().toISOString() })
          );
        }
      },
    });
    cy.wait("@configPublica");
    // Aguarda as traduções carregarem; antes disso as mensagens aparecem como chaves (auth.messages.*)
    cy.window({ log: false }).its("i18n", { log: false }).then({ timeout: 15000 }, (i18n) => i18n.ready());
    cy.get(el.titulo).should("have.text", "Bem-vindo ao HealphHub");
  }

  validarMensagemErro(mensagem) {
    cy.get(el.mensagem)
      .should("be.visible")
      .and("have.class", "text-rose-600")
      .and("have.text", mensagem);
  }

  validarSemMensagem() {
    cy.get(el.mensagem).should("not.be.visible");
  }

  validarConsentimentoSalvo(escolha) {
    cy.window({ log: false }).then((win) => {
      const salvo = JSON.parse(win.localStorage.getItem(CHAVE_COOKIES));
      expect(salvo, "consentimento salvo").to.have.property("choice", escolha);
    });
  }
}

export default new ComumPage();
