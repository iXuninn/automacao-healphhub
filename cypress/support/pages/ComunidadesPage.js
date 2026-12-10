import { ComunidadesElements as el } from "../elements/ComunidadesElements";

// Diretório de comunidades (barra lateral, Seu Feed / Descobrir / Perto de você) e criação
const ABAS = { "Seu Feed": "feed", Descobrir: "descobrir", "Perto de você": "perto" };
const OK_OU_CACHE = [200, 304];

function idDaAba(nome) {
  const id = ABAS[nome];
  if (!id) throw new Error(`Aba desconhecida: "${nome}". Opções: ${Object.keys(ABAS).join(", ")}`);
  return id;
}

class ComunidadesPage {
  // A lista é carregada na primeira vez que a aba Comunidades abre
  prepararCarregamento() {
    cy.intercept("GET", "**/api/web/communities").as("carregarComunidades");
  }

  esperarCarregamento() {
    cy.wait("@carregarComunidades").its("response.statusCode").should("be.oneOf", OK_OU_CACHE);
  }

  validarDiretorio() {
    cy.get(el.telaDiretorio).should("be.visible");
    Object.entries(ABAS).forEach(([nome, id]) => cy.get(el.aba(id)).should("be.visible").and("contain", nome));
    cy.get(el.botaoCriar).should("be.visible");
  }

  abrirAba(nome) {
    cy.get(el.aba(idDaAba(nome))).click();
  }

  validarAbaAberta(nome, titulo) {
    const id = idDaAba(nome);
    cy.get(el.conteudoAba(id)).should("be.visible");
    if (titulo) cy.get(el.conteudoAba(id)).should("contain", titulo);
    Object.values(ABAS)
      .filter((outra) => outra !== id)
      .forEach((outra) => cy.get(el.conteudoAba(outra)).should("not.be.visible"));
  }

  // ---------- Barra lateral ----------
  linhaLateral(lista, nome) {
    return cy.contains(`${lista} ${el.linhaLateral}`, nome);
  }

  validarNaListaAdministro(nome) {
    this.linhaLateral(el.listaAdministro, nome).should("be.visible");
  }

  validarForaDaListaAdministro(nome) {
    cy.get(el.listaAdministro).should("not.contain", nome);
  }

  validarNaListaParticipo(nome) {
    this.linhaLateral(el.listaParticipo, nome).should("be.visible");
  }

  abrirDaListaAdministro(nome) {
    cy.intercept("GET", "**/api/web/feed?communityId=*").as("carregarFeedComunidade");
    this.linhaLateral(el.listaAdministro, nome).click();
    cy.wait("@carregarFeedComunidade").its("response.statusCode").should("be.oneOf", OK_OU_CACHE);
  }

  buscar(termo) {
    cy.get(el.buscaLateral).clear();
    cy.get(el.buscaLateral).type(termo, { delay: 0 });
  }

  validarBuscaMostra(nome) {
    this.linhaLateral(el.listaAdministro, nome).should("be.visible");
  }

  validarBuscaEsconde(nome) {
    this.linhaLateral(el.listaAdministro, nome).should("not.be.visible");
  }

  // ---------- Descobrir ----------
  cartaoDescobrir(nome) {
    return cy.contains(`${el.gradeDescobrir} ${el.cartaoDescobrir}`, nome);
  }

  participarPeloCartao(nome) {
    cy.intercept("POST", "**/api/web/communities/*/join").as("participar");
    this.cartaoDescobrir(nome).find(el.botaoParticiparCartao).should("have.text", "Participar").click();
    cy.wait("@participar").its("response.statusCode").should("eq", 200);
  }

  validarForaDoDescobrir(nome) {
    cy.get(el.gradeDescobrir).should("not.contain", nome);
  }

  // ---------- Criar ----------
  abrirCriacao() {
    cy.get(el.botaoCriar).click();
    cy.get(el.modalCriar).should("be.visible");
  }

  preencherCriacao({ nome, descricao, segmento }) {
    if (nome) cy.get(el.nomeNova).type(nome, { delay: 0 });
    if (descricao) cy.get(el.descricaoNova).type(descricao, { delay: 0 });
    if (segmento) cy.get(el.segmentoNova).type(segmento, { delay: 0 });
  }

  confirmarCriacao() {
    cy.intercept("POST", "**/api/web/communities").as("criarComunidade");
    cy.get(el.botaoConfirmarCriacao).click();
    return cy.wait("@criarComunidade").then(({ request, response }) => {
      expect(response.statusCode, "comunidade criada").to.be.oneOf([200, 201]);
      expect(request.body.visibility, "visibilidade padrão").to.eq("Pública");
      return response.body.community;
    });
  }

  // Validação na tela: nada é enviado ao servidor
  confirmarCriacaoSemEnviar() {
    cy.intercept("POST", "**/api/web/communities", cy.spy().as("envioComunidade"));
    cy.get(el.botaoConfirmarCriacao).click();
  }

  validarNadaEnviado() {
    cy.get("@envioComunidade").should("not.have.been.called");
    cy.get(el.modalCriar).should("be.visible");
  }

  validarModalCriacaoFechado() {
    cy.get(el.modalCriar).should("not.be.visible");
  }

  usarModelo(nome) {
    cy.contains(el.modelos, nome).click();
  }

  validarCamposPreenchidos({ nome, descricao, segmento }) {
    cy.get(el.nomeNova).should("have.value", nome);
    cy.get(el.segmentoNova).should("have.value", segmento);
    cy.get(el.descricaoNova).should("have.value", descricao);
  }
}

export default new ComunidadesPage();
