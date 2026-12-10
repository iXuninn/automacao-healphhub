import { ComunidadesElements as el } from "../elements/ComunidadesElements";

// Página de uma comunidade: cabeçalho, abas, publicar/aprovar, arquivos, configurações
const ABAS = { Feed: "feed", Fotos: "fotos", Arquivos: "arquivos" };
const OK_OU_CACHE = [200, 304];

function idDaAba(nome) {
  const id = ABAS[nome];
  if (!id) throw new Error(`Aba desconhecida: "${nome}". Opções: ${Object.keys(ABAS).join(", ")}`);
  return id;
}

class ComunidadePaginaPage {
  // Abre direto pelo endereço /comunidade/<slug> (logado, o app abre a página dentro dele)
  abrirPeloEndereco(slug) {
    cy.intercept("GET", "**/api/web/feed?communityId=*").as("carregarFeedComunidade");
    cy.visit(`/comunidade/${slug}`);
    cy.get(el.telaPagina).should("be.visible");
    cy.wait("@carregarFeedComunidade").its("response.statusCode").should("be.oneOf", OK_OU_CACHE);
  }

  validarCabecalho({ nome, segmento, descricao, papel, membros }) {
    cy.get(el.telaPagina).should("be.visible");
    cy.get(el.nome).should("contain", nome);
    if (segmento) cy.get(el.segmento).should("have.text", segmento);
    if (descricao) cy.get(el.descricao).should("be.visible").and("have.text", descricao);
    if (papel) cy.get(el.linhaInfo).should("contain", papel);
    if (membros) cy.get(el.linhaInfo).should("contain", membros);
  }

  validarEndereco(slug) {
    cy.location("pathname").should("eq", `/comunidade/${slug}`);
  }

  abrirAba(nome) {
    cy.get(el.abaPagina(idDaAba(nome))).click();
  }

  validarAbaAberta(nome, textoVazio) {
    const id = idDaAba(nome);
    cy.get(el.conteudoAbaPagina(id)).should("be.visible").and("contain", textoVazio);
    cy.get(el.abaPagina(id)).should("have.class", "text-white");
    Object.values(ABAS)
      .filter((outra) => outra !== id)
      .forEach((outra) => cy.get(el.conteudoAbaPagina(outra)).should("not.be.visible"));
  }

  // ---------- Publicar / aprovar ----------
  publicar(texto) {
    cy.intercept("POST", "**/api/web/feed").as("publicarNaComunidade");
    cy.get(el.caixaPublicar).should("be.visible");
    cy.get(el.campoPublicar).type(texto, { delay: 0 });
    cy.get(el.botaoPublicar).click();
    return cy.wait("@publicarNaComunidade").then(({ request, response }) => {
      expect(response.statusCode, "publicação criada").to.be.oneOf([200, 201]);
      expect(request.body.communityId, "publicada na comunidade").to.be.a("number");
      return response.body.post.id;
    });
  }

  validarPublicacao(id, texto) {
    cy.get(el.publicacao(id)).should("be.visible").and("contain", texto);
    cy.get(el.campoPublicar).should("have.value", "");
  }

  validarPublicacaoPendente(id) {
    cy.get(el.publicacao(id)).should("contain", "Publicação aguardando aprovação.").find(el.botaoAprovar).should("be.visible");
  }

  aprovar(id) {
    cy.intercept("PUT", `**/api/web/feed/${id}/approve`).as("aprovar");
    cy.get(el.publicacao(id)).find(el.botaoAprovar).click();
    cy.wait("@aprovar").its("response.statusCode").should("eq", 200);
  }

  validarPublicacaoAprovada(id, texto) {
    cy.get(el.publicacao(id)).should("contain", texto).and("not.contain", "aguardando aprovação");
  }

  // ---------- Participar / sair / compartilhar ----------
  sair() {
    cy.intercept("POST", "**/api/web/communities/*/leave").as("sair");
    cy.get(el.botaoSair).should("have.text", "Sair da Comunidade").click();
    cy.wait("@sair").its("response.statusCode").should("eq", 200);
  }

  validarBotaoParticipar() {
    cy.get(el.botaoParticipar).should("be.visible").and("have.text", "Participar");
    cy.get(el.caixaPublicar).should("not.be.visible");
  }

  validarBotaoSair() {
    cy.get(el.botaoSair).should("be.visible").and("have.text", "Sair da Comunidade");
    cy.get(el.caixaPublicar).should("be.visible");
  }

  // Sem Web Share (navigator.share), o site copia o link: forço esse caminho e espiono a cópia
  compartilhar() {
    cy.window({ log: false }).then((win) => {
      Object.defineProperty(win.navigator, "share", { value: undefined, configurable: true });
      cy.stub(win.navigator.clipboard, "writeText").resolves().as("copiarTexto");
    });
    cy.get(el.botaoCompartilhar).click();
  }

  validarLinkCopiado(slug) {
    cy.location("origin").then((origem) => {
      cy.get("@copiarTexto").should("have.been.calledOnceWith", `${origem}/comunidade/${slug}`);
    });
  }

  // ---------- Arquivos ----------
  // Sem armazenamento S3 no ambiente local: o envio para /uploads é simulado (devolve uma URL)
  enviarArquivo(arquivo) {
    cy.intercept("POST", "**/api/web/uploads", {
      statusCode: 200,
      body: { url: `${Cypress.config("baseUrl")}/assets/img/icon-192.png` },
    }).as("enviarParaArmazenamento");
    cy.intercept("POST", "**/api/web/communities/*/files").as("salvarArquivo");
    cy.get(el.campoArquivo).selectFile(`cypress/fixtures/${arquivo}`);
    cy.wait("@enviarParaArmazenamento");
    cy.wait("@salvarArquivo").its("response.statusCode").should("be.oneOf", [200, 201]);
  }

  linhaArquivo(nome) {
    return cy.contains(`${el.listaArquivos} > div`, nome);
  }

  validarArquivo(nome, autor) {
    this.linhaArquivo(nome).should("be.visible").and("contain", autor);
  }

  removerArquivo(nome) {
    cy.intercept("DELETE", "**/api/web/communities/*/files/*").as("removerArquivo");
    this.linhaArquivo(nome).find(el.botaoRemoverArquivo).click();
  }

  esperarArquivoRemovido() {
    cy.wait("@removerArquivo").its("response.statusCode").should("eq", 200);
  }

  validarSemArquivos() {
    cy.get(el.listaArquivos).should("contain", "Nenhum arquivo disponível ainda.");
  }

  // ---------- Configurações ----------
  abrirConfiguracoes() {
    cy.get(el.cartaoConfiguracoes).should("be.visible").click();
    cy.get(el.modalConfiguracoes).should("be.visible");
  }

  mudarNome(nome) {
    cy.get(el.nomeConfiguracoes).clear();
    if (nome) cy.get(el.nomeConfiguracoes).type(nome, { delay: 0 });
  }

  marcarAprovacao() {
    cy.get(el.chaveAprovacao).check();
  }

  salvarConfiguracoes() {
    cy.intercept("PUT", "**/api/web/communities/*").as("salvarComunidade");
    cy.get(el.botaoSalvarConfiguracoes).click();
    return cy.wait("@salvarComunidade").then(({ request, response }) => {
      expect(response.statusCode, "configurações salvas").to.eq(200);
      return request.body;
    });
  }

  salvarConfiguracoesSemEnviar() {
    cy.intercept("PUT", "**/api/web/communities/*", cy.spy().as("envioConfiguracoes"));
    cy.get(el.botaoSalvarConfiguracoes).click();
  }

  validarConfiguracoesNaoEnviadas() {
    cy.get("@envioConfiguracoes").should("not.have.been.called");
    cy.get(el.modalConfiguracoes).should("be.visible");
  }

  validarModalConfiguracoesFechado() {
    cy.get(el.modalConfiguracoes).should("not.be.visible");
  }

  adicionarAdmin(nome) {
    cy.intercept("POST", "**/api/web/communities/*/admins").as("adicionarAdmin");
    cy.get(el.buscaAdmin).type(nome.split(" ")[1], { delay: 0 });
    cy.contains(`${el.resultadosAdmin} div`, nome).click();
    cy.wait("@adicionarAdmin").its("response.statusCode").should("be.oneOf", [200, 201]);
  }

  validarAdmin(nome) {
    cy.get(el.listaAdmins).should("contain", nome);
  }

  removerAdmin(nome) {
    cy.intercept("DELETE", "**/api/web/communities/*/admins/*").as("removerAdmin");
    cy.contains(`${el.listaAdmins} > div`, nome).find(el.botaoRemoverAdmin).click();
    cy.wait("@removerAdmin").its("response.statusCode").should("eq", 200);
  }

  validarSemAdmins() {
    cy.get(el.listaAdmins).should("have.text", "Nenhum administrador além do dono ainda.");
  }

  clicarEmExcluir() {
    cy.intercept("DELETE", "**/api/web/communities/*").as("excluirComunidade");
    cy.get(el.botaoExcluir).should("be.visible").click();
  }

  esperarExclusao() {
    cy.wait("@excluirComunidade").its("response.statusCode").should("eq", 200);
  }
}

export default new ComunidadePaginaPage();
