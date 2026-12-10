import { AppElements as el } from "../elements/AppElements";

const COOKIE_SESSAO = "healphhub_token";
const CHAVE_USUARIO = "healphhub_user";
const CHAVE_COOKIES = "healphhub_cookie_consent";
const CHAVE_IDIOMA = "hh_lang";
const CHAVE_TEMA = "healphhub_theme";

// Nome da aba no menu (como aparece na tela) -> id usado no HTML
const ABAS = {
  Início: "inicio",
  Comunidades: "comunidades",
  Instituições: "instituicoes",
  Vagas: "marketplace",
  Eventos: "eventos",
  Biblioteca: "biblioteca",
};

function idDaAba(nome) {
  const id = ABAS[nome];
  if (!id) throw new Error(`Aba desconhecida: "${nome}". Opções: ${Object.keys(ABAS).join(", ")}`);
  return id;
}

class AppPage {
  // Logado = feed da área logada carregado + cookie de sessão + usuário salvo pelo front.
  // O feed vem primeiro: só existe em allpages.html, então espera (com retry) o redirecionamento
  // pós-login terminar. Checar o pathname não serve: a tela de login também fica em "/".
  validarUsuarioLogado(email) {
    cy.get(el.listaPostsFeed).should("exist");
    cy.getCookie(COOKIE_SESSAO).should("exist");
    cy.window({ log: false })
      .its("localStorage", { log: false })
      .invoke("getItem", CHAVE_USUARIO)
      .should((salvo) => {
        expect(salvo, "usuário salvo no localStorage").to.be.a("string");
        expect(JSON.parse(salvo), "usuário logado").to.have.property("email", email);
      });
  }

  // Fecha de vez o checklist "primeiros passos" (no servidor e no usuário guardado pelo front)
  marcarBoasVindasComoVistas() {
    cy.request({
      method: "PUT",
      url: "/api/web/users/me/onboarding-seen",
      headers: { Origin: Cypress.config("baseUrl") },
      log: false,
    });
    cy.window({ log: false }).then((win) => {
      const usuario = JSON.parse(win.localStorage.getItem(CHAVE_USUARIO) || "{}");
      win.localStorage.setItem(CHAVE_USUARIO, JSON.stringify({ ...usuario, has_seen_onboarding: true }));
    });
  }

  lerUsuarioSalvo() {
    return cy.window({ log: false }).then((win) => win.localStorage.getItem(CHAVE_USUARIO));
  }

  // Abre a área logada com a sessão já nos cookies: português, cookies aceitos e tema claro.
  // usuarioSalvo = o JSON que o front guarda no localStorage ao fazer login (ver sessao.js).
  acessarAreaLogada(usuarioSalvo) {
    cy.intercept("GET", "**/api/web/feed*").as("carregarFeed");
    cy.visit("/", {
      onBeforeLoad(win) {
        if (usuarioSalvo) win.localStorage.setItem(CHAVE_USUARIO, usuarioSalvo);
        win.localStorage.setItem(CHAVE_IDIOMA, "pt");
        win.localStorage.setItem(CHAVE_TEMA, "light");
        win.localStorage.setItem(
          CHAVE_COOKIES,
          JSON.stringify({ choice: "accepted", at: new Date().toISOString() })
        );
      },
    });
    cy.get(el.listaPostsFeed).should("exist");
    cy.wait("@carregarFeed");
    cy.window({ log: false }).its("i18n", { log: false }).then({ timeout: 15000 }, (i18n) => i18n.ready());
    // Garantia extra: se o checklist de boas-vindas ainda aparecer, fecha
    cy.get("body").then(($body) => {
      if ($body.find(el.botaoFecharBoasVindas).length) cy.get(el.botaoFecharBoasVindas).click();
    });
  }

  // ---------- Navegação ----------
  navegarPara(nomeAba) {
    cy.get(el.abaMenu(idDaAba(nomeAba))).click();
  }

  validarTelaAberta(nomeAba) {
    const id = idDaAba(nomeAba);
    cy.get(el.tela(id)).should("be.visible");
    // A aba ativa fica com fundo azul e texto branco
    cy.get(el.abaMenu(id)).should("have.class", "text-white");
  }

  // ---------- Tema ----------
  alternarTema() {
    cy.get(el.botaoTema).click();
  }

  validarTema(tema) {
    const escuro = tema === "escuro";
    cy.get("html").should(escuro ? "have.class" : "not.have.class", "dark");
    cy.get(el.iconeTema).should("have.class", escuro ? "fa-sun" : "fa-moon");
    cy.window({ log: false }).its("localStorage", { log: false }).invoke("getItem", CHAVE_TEMA).should("eq", escuro ? "dark" : "light");
  }

  // ---------- Menu do usuário ----------
  abrirMenuUsuario() {
    // O menu leva 180 ms para fechar de vez: clicar antes disso fecharia de novo em vez de abrir
    cy.get(el.menuUsuario).should("have.class", "hidden");
    cy.get(el.botaoMenuUsuario).click();
    cy.get(el.menuUsuario).should("be.visible").and("not.have.class", "opacity-0");
  }

  // Avisos de sucesso ficam 4 s no canto de cima e podem cobrir botões do cabeçalho do chat
  esperarAvisosSumirem() {
    cy.get(`${el.avisos} > div`, { timeout: 8000 }).should("not.exist");
  }

  validarMenuUsuario(email) {
    cy.get(el.nomeMenuUsuario).should("be.visible").and("not.be.empty");
    cy.get(el.emailMenuUsuario).should("have.text", email);
  }

  clicarNoMenuUsuario(opcao) {
    cy.contains(el.itensMenuUsuario, opcao).should("be.visible").click();
  }

  validarTelaDeLoginAposSair() {
    cy.location("search").should("include", "logged_out=true");
    cy.get("#loginView").should("be.visible");
    cy.window({ log: false }).its("localStorage", { log: false }).invoke("getItem", CHAVE_USUARIO).should("be.null");
  }

  // ---------- Componentes globais ----------
  validarAviso(mensagem) {
    cy.get(el.avisos).contains(mensagem).should("be.visible");
  }

  confirmarDialogo() {
    cy.get(el.botaoConfirmarDialogo).should("be.visible").click();
  }
}

export default new AppPage();
