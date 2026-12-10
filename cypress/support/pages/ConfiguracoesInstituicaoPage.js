import el from "../elements/InstituicoesElements";
import AppPage from "./AppPage";

const c = el.configuracoes;

// Salvar o perfil e salvar a URL usam a mesma rota: PUT /api/web/institutions/<id>
const INSTITUICAO = /\/api\/web\/institutions\/\d+$/;

// Janela "Configurações da instituição" (aberta pelo cartão "Configurações" da página)
class ConfiguracoesInstituicaoPage {
  abrir() {
    cy.intercept("GET", "**/api/web/institutions/*/team").as("equipe");
    cy.get(el.cartaoConfiguracoes).click();
    cy.wait("@equipe");
    cy.get(c.janela).should("be.visible");
  }

  // Quem não é proprietário nem administrador só vê a equipe (e o botão de sair)
  validarSoEquipe() {
    cy.get(c.secaoPerfil).should("not.be.visible");
    cy.get(c.url).should("not.be.visible");
    cy.get(c.membros).should("be.visible");
  }

  // ---------- Perfil ----------
  preencherPerfil(dados) {
    Object.entries(dados).forEach(([campo, valor]) => {
      const seletor = c[campo];
      if (!seletor) throw new Error(`Campo do perfil desconhecido: "${campo}"`);
      cy.get(seletor).clear();
      if (valor !== "") cy.get(seletor).type(valor);
    });
  }

  // Devolve a requisição (a primeira, se a página pedir confirmação e reenviar)
  salvarPerfil() {
    cy.intercept({ method: "PUT", pathname: INSTITUICAO }).as("salvarInstituicao");
    cy.get(c.salvarPerfil).click();
    return cy.wait("@salvarInstituicao");
  }

  salvarPerfilSemEnviar() {
    cy.intercept({ method: "PUT", pathname: INSTITUICAO }, cy.spy().as("envioDaInstituicao"));
    cy.get(c.salvarPerfil).click();
  }

  validarErroPerfil(texto) {
    cy.get(c.erroPerfil).should("be.visible").and("have.text", texto);
  }

  validarNadaEnviado() {
    cy.get("@envioDaInstituicao").should("not.have.been.called");
  }

  // ---------- URL personalizada ----------
  mudarUrl(valor) {
    cy.get(c.url).clear();
    cy.get(c.url).type(valor);
  }

  salvarUrl() {
    cy.intercept({ method: "PUT", pathname: INSTITUICAO }).as("salvarInstituicao");
    cy.get(c.salvarUrl).click();
    return cy.wait("@salvarInstituicao");
  }

  salvarUrlSemEnviar() {
    cy.intercept({ method: "PUT", pathname: INSTITUICAO }, cy.spy().as("envioDaInstituicao"));
    cy.get(c.salvarUrl).click();
  }

  validarErroUrl(texto) {
    cy.get(c.erroUrl).should("be.visible").and("have.text", texto);
  }

  // ---------- Equipe ----------
  convidar(nome, papel) {
    cy.intercept("POST", "**/api/web/institutions/*/admins").as("convidar");
    cy.get(c.papelDoConvite).select(papel);
    cy.get(c.buscaConvite).type(nome);
    cy.contains(c.resultadoConvite, nome).click();
    return cy.wait("@convidar");
  }

  validarConvitePendente(nome, papel) {
    cy.get(c.convitesPendentes).should("contain.text", "Convites pendentes");
    cy.contains(c.linhaConvite, nome).should("be.visible").and("contain.text", papel);
  }

  validarSemConvitePendente(nome) {
    cy.get(c.convitesPendentes).should("not.contain.text", nome);
  }

  cancelarConvite(nome) {
    cy.intercept("DELETE", "**/api/web/institutions/*/invites/*").as("cancelarConvite");
    cy.contains(c.linhaConvite, nome).find(c.cancelarConvite).click();
    return cy.wait("@cancelarConvite");
  }

  membro(nome) {
    return cy.contains(c.membros, nome);
  }

  // O papel aparece numa lista de escolha (quando posso mudá-lo) ou numa etiqueta
  validarMembro(nome, papel) {
    this.membro(nome).should(($linha) => {
      const escolha = $linha.find("select");
      const papelAtual = escolha.length > 0 ? escolha.find("option:selected").text() : $linha.text();
      expect(papelAtual).to.contain(papel);
    });
  }

  validarForaDaEquipe(nome) {
    cy.get(c.membros).should("not.contain.text", nome);
  }

  mudarPapel(nome, papel) {
    cy.intercept("PUT", "**/api/web/institutions/*/admins/*").as("mudarPapel");
    this.membro(nome).find(c.papelDoMembro).select(papel);
    return cy.wait("@mudarPapel");
  }

  remover(nome) {
    cy.intercept("DELETE", "**/api/web/institutions/*/admins/*").as("removerDaEquipe");
    this.membro(nome).find(c.remover).click();
    AppPage.confirmarDialogo();
    return cy.wait("@removerDaEquipe");
  }

  transferirPropriedade(nome) {
    cy.intercept("POST", "**/api/web/institutions/*/transfer-ownership").as("transferir");
    this.membro(nome).find(c.transferir).click();
    AppPage.confirmarDialogo();
    return cy.wait("@transferir");
  }

  validarSemSairDaEquipe() {
    cy.get(c.sairDaEquipe).should("not.be.visible");
  }

  sairDaEquipe() {
    cy.intercept("DELETE", "**/api/web/institutions/*/admins/*").as("sairDaEquipe");
    cy.get(c.sairDaEquipe).should("be.visible").click();
    AppPage.confirmarDialogo();
    return cy.wait("@sairDaEquipe");
  }

  // ---------- Histórico ----------
  abrirHistorico() {
    cy.intercept("GET", "**/api/web/institutions/*/audit-log").as("historico");
    cy.get(c.abrirHistorico).click();
    cy.wait("@historico");
    cy.get(el.historico.janela).should("be.visible");
  }

  validarNoHistorico(texto) {
    cy.get(el.historico.lista).should("contain.text", texto);
  }

  // ---------- Funcionários ----------
  adicionarFuncionarioSemPerfil(nome) {
    cy.intercept("POST", "**/api/web/institutions/*/staff").as("adicionarFuncionario");
    cy.get(c.buscaFuncionario).type(nome);
    cy.contains(c.resultadoFuncionario, `Adicionar "${nome}" sem vincular perfil`).click();
    return cy.wait("@adicionarFuncionario");
  }

  validarFuncionario(nome) {
    cy.contains(c.linhaFuncionario, nome).should("be.visible");
  }

  removerFuncionario(nome) {
    cy.intercept("DELETE", "**/api/web/institutions/*/staff/*").as("removerFuncionario");
    cy.contains(c.linhaFuncionario, nome).find(c.removerFuncionario).click();
    return cy.wait("@removerFuncionario");
  }

  validarSemFuncionarios() {
    cy.get(c.funcionarios).should("contain.text", "Nenhum funcionário cadastrado ainda.");
  }
}

export default new ConfiguracoesInstituicaoPage();
