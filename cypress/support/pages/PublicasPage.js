// Páginas públicas (sem login): FAQ, Contato, Feedback, Transparência, páginas legais e 404

const CHAVE_COOKIES = "healphhub_cookie_consent";
const CHAVE_IDIOMA = "hh_lang";

const el = {
  titulo: "h1",
  faqPergunta: "details",
  contato: {
    nome: "#contactName",
    email: "#contactEmail",
    assunto: "#contactSubject",
    mensagem: "#contactMessage",
    enviar: '[data-cy="contact-submit-button"]',
    erro: "#contactFormError",
  },
  feedback: {
    nota: (n) => `[data-cy="fb-rating-${n}"]`,
    categoria: (c) => `[data-cy="fb-choice-${c}"]`,
    mensagem: "#feedbackMessage",
    enviar: '[data-cy="feedback-submit-button"]',
    erro: "#feedbackFormError",
    sucesso: "#feedbackSuccess",
  },
  transparencia: {
    ano: "#transparencyYear",
    relatorio: "#transparencyReport",
  },
  // Página gerada pelo servidor para /in/usuario e /comunidade/slug (visitante sem login)
  paginaGerada: {
    nome: ".card h1",
    texto: ".card .bio",
    selo: ".card .badge",
    convite: ".card a.cta",
    canonico: 'link[rel="canonical"]',
  },
  telaLogin: "#loginView",
  listaFeed: "#feedPostsList",
};

// Token do convite de grupo guardado pela tela de login para abrir depois de entrar
const CHAVE_CONVITE_GRUPO = "healphhub_pending_group_invite";

// Categoria como aparece na tela -> valor do HTML
const CATEGORIAS_FEEDBACK = { Sugestão: "sugestao", Problema: "problema", Elogio: "elogio", Outro: "outro" };

class PublicasPage {
  acessar(caminho) {
    cy.visit(caminho, {
      failOnStatusCode: false,
      onBeforeLoad(win) {
        win.localStorage.setItem(CHAVE_IDIOMA, "pt");
        win.localStorage.setItem(CHAVE_COOKIES, JSON.stringify({ choice: "accepted", at: new Date().toISOString() }));
      },
    });
    cy.window({ log: false }).its("i18n", { log: false }).then({ timeout: 15000 }, (i18n) => i18n.ready());
  }

  validarTitulo(texto) {
    cy.get(el.titulo).first().should("be.visible").and("contain.text", texto);
  }

  validarStatusHttp(caminho, status) {
    cy.request({ url: caminho, failOnStatusCode: false }).its("status").should("eq", status);
  }

  validarConteudo() {
    cy.get("main, body").first().invoke("text").its("length").should("be.greaterThan", 500);
  }

  // ---------- FAQ ----------
  clicarNaPergunta(indice) {
    cy.get(el.faqPergunta).eq(indice - 1).find("summary").click();
  }

  validarPerguntaAberta(indice, aberta) {
    cy.get(el.faqPergunta).eq(indice - 1).should(aberta ? "have.attr" : "not.have.attr", "open");
  }

  // ---------- Contato ----------
  preencherContato({ nome, email, assunto, mensagem }) {
    const c = el.contato;
    if (nome) cy.get(c.nome).type(nome, { delay: 0 });
    if (email) cy.get(c.email).type(email, { delay: 0 });
    if (assunto) cy.get(c.assunto).type(assunto, { delay: 0 });
    if (mensagem) cy.get(c.mensagem).type(mensagem, { delay: 0 });
  }

  enviarContato() {
    cy.intercept("POST", "**/api/web/contact").as("enviarContato");
    cy.get(el.contato.enviar).click();
  }

  validarContatoEnviado() {
    cy.wait("@enviarContato").its("response.statusCode").should("eq", 201);
    cy.location("pathname").should("eq", "/obrigado.html");
    this.validarTitulo("Mensagem enviada com sucesso!");
  }

  validarErroContato(mensagem) {
    cy.get(el.contato.erro).should("be.visible").and("have.text", mensagem);
  }

  // O navegador barra o envio (campo obrigatório / formato inválido) antes de chamar a API
  validarCampoInvalido(campo) {
    const seletor = { nome: el.contato.nome, email: el.contato.email, mensagem: el.contato.mensagem }[campo];
    cy.get(seletor).then(($campo) => {
      expect($campo[0].checkValidity(), `campo ${campo} válido?`).to.be.false;
    });
    cy.get("@enviarContato.all").should("have.length", 0);
    cy.location("pathname").should("eq", "/contato.html");
  }

  // ---------- Feedback ----------
  escolherNota(nota) {
    cy.get(el.feedback.nota(nota)).click();
    cy.get(el.feedback.nota(nota)).should("have.attr", "aria-pressed", "true");
  }

  escolherCategoria(nome) {
    const valor = CATEGORIAS_FEEDBACK[nome];
    if (!valor) throw new Error(`Categoria desconhecida: "${nome}"`);
    cy.get(el.feedback.categoria(valor)).click();
    cy.get(el.feedback.categoria(valor)).should("have.attr", "aria-pressed", "true");
  }

  escreverFeedback(texto) {
    cy.get(el.feedback.mensagem).type(texto, { delay: 0 });
  }

  enviarFeedback() {
    cy.intercept("POST", "**/api/web/feedback").as("enviarFeedback");
    cy.get(el.feedback.enviar).click();
  }

  validarFeedbackEnviado() {
    cy.wait("@enviarFeedback").its("response.statusCode").should("be.oneOf", [200, 201]);
    cy.get(el.feedback.sucesso).should("be.visible").and("contain", "Obrigado pelo feedback!");
  }

  validarErroFeedback(mensagem) {
    cy.get(el.feedback.erro).should("be.visible").and("have.text", mensagem);
    cy.get("@enviarFeedback.all").should("have.length", 0);
  }

  // ---------- Transparência ----------
  acessarTransparencia() {
    cy.intercept("GET", "**/api/web/transparency*").as("carregarTransparencia");
    this.acessar("/transparencia.html");
  }

  validarRelatorioCarregado() {
    cy.wait("@carregarTransparencia").its("response.statusCode").should("eq", 200);
    cy.get(el.transparencia.ano).find("option").should("have.length.greaterThan", 0);
    cy.get(el.transparencia.relatorio).should("be.visible").invoke("text").should("not.be.empty");
  }

  // ---------- Perfil e comunidade públicos (sem login) ----------
  // São páginas leves geradas pelo servidor (sem o JS do app), então não espera a tradução
  abrirPaginaGerada(caminho) {
    cy.visit(caminho, { failOnStatusCode: false });
  }

  validarPaginaGerada({ nome, texto, convite }) {
    cy.title().should("eq", `${nome} | HealphHub`);
    cy.get(el.paginaGerada.nome).should("be.visible").and("have.text", nome);
    cy.get(el.paginaGerada.texto).should("be.visible").and("contain.text", texto);
    cy.get(el.paginaGerada.convite)
      .should("be.visible")
      .and("contain.text", convite)
      .and("have.attr", "href", "/");
  }

  validarEnderecoCanonico(caminho) {
    cy.get(el.paginaGerada.canonico).should("have.attr", "href").and("match", new RegExp(`${caminho}$`));
  }

  validarMembrosDaComunidade(texto) {
    cy.get(el.paginaGerada.selo).should("have.text", texto);
  }

  // ---------- Login / convite de grupo ----------
  validarTelaDeLogin() {
    cy.get(el.telaLogin).should("be.visible");
    cy.get(el.listaFeed).should("not.exist");
  }

  validarConviteGuardado(token) {
    cy.window({ log: false })
      .its("localStorage", { log: false })
      .invoke("getItem", CHAVE_CONVITE_GRUPO)
      .should("eq", token);
  }
}

export default new PublicasPage();
