import { FeedElements as el } from "../elements/FeedElements";

// Curtida ativa: botão azul. Sem reação: botão cinza (ver REACTIONS em assets/js/feed.js)
const CLASSE_CURTIDO = "text-sky-600";

class FeedPage {
  // ---------- Publicar ----------
  escreverPublicacao(texto) {
    cy.get(el.campoPublicacao).clear();
    if (texto) cy.get(el.campoPublicacao).type(texto, { delay: 0 });
  }

  // Publica e devolve o id criado (lido da resposta da API)
  publicar() {
    cy.intercept("POST", "**/api/web/feed").as("publicar");
    cy.get(el.botaoPublicar).click();
    return cy.wait("@publicar").then(({ response }) => {
      expect(response.statusCode, "status da publicação").to.eq(201);
      return response.body.post.id;
    });
  }

  clicarPublicarSemConteudo() {
    cy.get(el.botaoPublicar).click();
  }

  validarCampoPublicacaoVazio() {
    cy.get(el.campoPublicacao).should("have.value", "");
  }

  // Escolhe Público / Conexões antes de publicar
  escolherVisibilidade(opcao) {
    cy.get(el.seletorVisibilidade).select(opcao);
  }

  // Anexa uma imagem da pasta cypress/fixtures (o envio vai para /uploads/post-media).
  // O ambiente local não tem bucket de armazenamento (S3/R2): por padrão o upload é simulado e
  // devolve uma imagem que já existe no site. Com bucket: --expose uploadReal=true
  anexarImagem(arquivo) {
    if (Cypress.expose("uploadReal")) {
      cy.intercept("POST", "**/api/web/uploads/post-media").as("enviarMidia");
    } else {
      cy.intercept("POST", "**/api/web/uploads/post-media", {
        statusCode: 200,
        body: { items: [{ url: "/assets/img/icon-192.png", mediaType: "image" }] },
      }).as("enviarMidia");
    }
    cy.get(el.campoMidia).selectFile(`cypress/fixtures/${arquivo}`, { force: true });
    cy.wait("@enviarMidia").its("response.statusCode").should("be.oneOf", [200, 201]);
    cy.get(el.previaAnexos).should("be.visible").find("img").should("have.length", 1);
  }

  removerMidiaAnexada() {
    cy.get(el.botaoRemoverMidia).first().click();
    cy.get(el.previaAnexos).should("not.be.visible");
  }

  // Publica e devolve o corpo do post criado (para conferir visibilidade, imagem etc.)
  publicarERetornarPost() {
    cy.intercept("POST", "**/api/web/feed").as("publicar");
    cy.get(el.botaoPublicar).click();
    return cy.wait("@publicar").then(({ request, response }) => {
      expect(response.statusCode, "status da publicação").to.eq(201);
      return { pedido: request.body, post: response.body.post };
    });
  }

  validarImagemNaPublicacao(id) {
    this.publicacao(id)
      .find(el.imagemPublicacao)
      .should("be.visible")
      .and(($img) => expect($img[0].naturalWidth, "imagem carregada").to.be.greaterThan(0));
  }

  validarLimiteDeCaracteres(limite) {
    cy.get(el.campoPublicacao).should("have.attr", "maxlength", String(limite));
    cy.get(el.campoPublicacao).invoke("val").its("length").should("eq", limite);
  }

  // Preenche direto (digitar 3000+ letras seria lento) e dispara o evento de digitação
  colarTexto(texto) {
    cy.get(el.campoPublicacao).invoke("val", texto.slice(0, 3000)).trigger("input");
  }

  // ---------- Modo do feed ----------
  escolherModoFeed(modo) {
    const botao = modo === "Seguindo" ? el.modoSeguindo : el.modoParaVoce;
    // Alias novo a cada troca: um alias antigo ainda "pegaria" requisições de recargas anteriores
    const alias = `trocarModoFeed${Date.now()}`;
    cy.intercept("GET", "**/api/web/feed*").as(alias);
    cy.get(botao).click();
    cy.wait(`@${alias}`).its("request.url").should(modo === "Seguindo" ? "include" : "not.include", "following=true");
  }

  validarModoFeed(modo) {
    const [ativo, inativo] = modo === "Seguindo" ? [el.modoSeguindo, el.modoParaVoce] : [el.modoParaVoce, el.modoSeguindo];
    cy.get(ativo).should("have.class", "shadow-sm");
    cy.get(inativo).should("not.have.class", "shadow-sm");
    // Sem escolha salva, o feed abre em "Para você"
    cy.window({ log: false }).its("localStorage", { log: false }).invoke("getItem", "feedMode")
      .should((salvo) => expect(salvo || "foryou").to.eq(modo === "Seguindo" ? "following" : "foryou"));
  }

  // ---------- Hashtag ----------
  abrirHashtag(id, tag) {
    cy.intercept("GET", `**/api/web/feed?hashtag=${tag}`).as("feedHashtag");
    this.publicacao(id).contains("a", `#${tag}`).click();
    cy.wait("@feedHashtag").its("response.statusCode").should("eq", 200);
  }

  validarFeedDaHashtag(tag, id) {
    cy.get(el.listaFeed).should("contain", `#${tag}`);
    cy.get(el.voltarAoFeed).should("be.visible");
    cy.get(`${el.listaFeed} ${el.publicacao(id)}`).should("be.visible");
  }

  voltarAoFeed() {
    cy.get(el.voltarAoFeed).click();
    cy.get(el.voltarAoFeed).should("not.exist");
  }

  // ---------- Card ----------
  publicacao(id) {
    return cy.get(el.publicacao(id)).should("be.visible");
  }

  validarTextoPublicacao(id, texto) {
    this.publicacao(id).find(el.textoPublicacao).should("be.visible").and("contain.text", texto);
  }

  validarPublicacaoRemovida(id) {
    cy.get(el.publicacao(id)).should("not.exist");
  }

  abrirOpcoes(id) {
    this.publicacao(id).find(el.botaoOpcoes).click();
  }

  // ---------- Editar ----------
  editarPublicacao(id, novoTexto) {
    this.abrirOpcoes(id);
    this.publicacao(id).find(el.opcaoEditar).should("be.visible").click();
    this.publicacao(id).find(el.campoEdicao).should("be.visible").clear();
    this.publicacao(id).find(el.campoEdicao).type(novoTexto, { delay: 0 });
    this.publicacao(id).find(el.botaoSalvarEdicao).click();
  }

  comecarEdicaoECancelar(id, textoDescartado) {
    this.abrirOpcoes(id);
    this.publicacao(id).find(el.opcaoEditar).should("be.visible").click();
    this.publicacao(id).find(el.campoEdicao).should("be.visible").clear();
    this.publicacao(id).find(el.campoEdicao).type(textoDescartado, { delay: 0 });
    this.publicacao(id).find(el.botaoCancelarEdicao).click();
    this.publicacao(id).find(el.campoEdicao).should("not.exist");
  }

  // ---------- Desativar comentários ----------
  alternarComentarios(id) {
    cy.intercept("PUT", `**/api/web/feed/${id}/comments-disabled`).as("alternarComentarios");
    this.abrirOpcoes(id);
    this.publicacao(id).find(el.opcaoComentarios).should("be.visible").click();
    cy.wait("@alternarComentarios").its("response.statusCode").should("eq", 200);
  }

  validarComentariosDesativados(id, desativados) {
    this.abrirComentarios(id);
    if (desativados) {
      cy.get(el.painelComentarios(id)).should("contain", "O autor desativou os comentários desta publicação.");
      cy.get(el.painelComentarios(id)).find(el.campoComentario).should("not.exist");
    } else {
      cy.get(el.painelComentarios(id)).find(el.campoComentario).should("be.visible");
    }
  }

  // ---------- Compartilhar ----------
  // Devolve o id da publicação nova (o compartilhamento)
  compartilharNoFeed(id) {
    cy.intercept("POST", "**/api/web/feed").as("compartilhar");
    this.publicacao(id).find(el.botaoCompartilhar).click();
    this.publicacao(id).find(el.menuCompartilhar).should("be.visible").contains("Compartilhar no feed").click();
    return cy.wait("@compartilhar").then(({ request, response }) => {
      expect(response.statusCode, "status do compartilhamento").to.eq(201);
      expect(request.body.sharedPostId, "publicação compartilhada").to.eq(id);
      return response.body.post.id;
    });
  }

  validarCompartilhamento(idCompartilhamento, textoOriginal) {
    this.publicacao(idCompartilhamento).should("contain.text", textoOriginal);
  }

  // ---------- Excluir ----------
  escolherExcluir(id) {
    this.abrirOpcoes(id);
    this.publicacao(id).find(el.opcaoExcluir).should("be.visible").click();
  }

  // ---------- Curtir ----------
  clicarCurtir(id) {
    this.publicacao(id).find(el.botaoCurtir).click();
  }

  validarCurtida(id, curtido) {
    this.publicacao(id)
      .find(el.botaoCurtir)
      .should(curtido ? "have.class" : "not.have.class", CLASSE_CURTIDO);
    this.publicacao(id).find(el.rotuloReacao).should("have.text", "Curtir");
    this.publicacao(id).find(el.contadorReacoes).should("have.text", curtido ? "1" : "");
  }

  // Passa o mouse no botão (abre o seletor de reações) e escolhe pelo nome (Amei, Risos...)
  reagir(id, nomeReacao) {
    cy.intercept("POST", `**/api/web/feed/${id}/react`).as("reagir");
    this.publicacao(id).find(".reaction-wrapper").trigger("mouseenter");
    this.publicacao(id).find(el.seletorReacoes).should("be.visible");
    this.publicacao(id).find(`${el.opcaoReacao}[title="${nomeReacao}"]`).click();
    cy.wait("@reagir").its("response.statusCode").should("eq", 200);
  }

  validarReacao(id, nomeReacao, emoji) {
    this.publicacao(id).find(el.rotuloReacao).should("have.text", nomeReacao);
    this.publicacao(id).find(el.emojiReacao).should("have.text", emoji);
    this.publicacao(id).find(el.contadorReacoes).should("have.text", "1");
  }

  // ---------- Comentários ----------
  responderComentario(id, textoComentario, resposta) {
    cy.get(el.painelComentarios(id)).contains(el.comentario, textoComentario).find(el.botaoResponderComentario).click();
    cy.get(el.painelComentarios(id)).find(el.campoComentario).should("have.attr", "placeholder").and("match", /^Respondendo a /);
    cy.get(el.painelComentarios(id)).find(el.campoComentario).type(resposta, { delay: 0 });
    cy.get(el.painelComentarios(id)).find(el.botaoEnviarComentario).click();
  }

  // Respostas ficam recuadas (classe ml-9) logo abaixo do comentário original
  validarResposta(id, resposta) {
    cy.get(el.painelComentarios(id)).contains(el.comentario, resposta).should("be.visible").and("have.class", "ml-9");
  }

  enviarComentarioVazio(id) {
    cy.intercept("POST", `**/api/web/feed/${id}/comments`).as("comentarVazio");
    cy.get(el.painelComentarios(id)).find(el.campoComentario).clear();
    cy.get(el.painelComentarios(id)).find(el.campoComentario).type("   ", { delay: 0 });
    cy.get(el.painelComentarios(id)).find(el.botaoEnviarComentario).click();
  }

  validarComentarioNaoEnviado(id) {
    cy.get("@comentarVazio.all").should("have.length", 0);
    cy.get(el.painelComentarios(id)).find(el.comentario).should("not.exist");
  }

  abrirComentarios(id) {
    this.publicacao(id).find(el.botaoComentar).click();
    cy.get(el.painelComentarios(id)).should("be.visible");
  }

  comentar(id, texto) {
    cy.get(el.painelComentarios(id)).find(el.campoComentario).type(texto, { delay: 0 });
    cy.get(el.painelComentarios(id)).find(el.botaoEnviarComentario).click();
  }

  validarComentario(id, texto) {
    cy.get(el.painelComentarios(id)).contains(el.comentario, texto).should("be.visible");
  }

  validarContadorComentarios(id, quantidade) {
    this.publicacao(id)
      .find(el.contadorComentarios)
      .should("have.text", quantidade > 0 ? `(${quantidade})` : "");
  }

  excluirComentario(id, texto) {
    cy.get(el.painelComentarios(id)).contains(el.comentario, texto).find(el.botaoExcluirComentario).click();
  }

  validarComentarioRemovido(id, texto) {
    cy.get(el.painelComentarios(id)).should("not.contain", texto);
  }
}

export default new FeedPage();
