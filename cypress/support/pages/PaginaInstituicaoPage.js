import el from "../elements/InstituicoesElements";
import AppPage from "./AppPage";

const { vagasDaPagina: v, listas: l, corpoClinico: cc } = el;

// Tipos das listas simples (texto da tela -> tipo da API)
const TIPOS_DE_LISTA = {
  Especialidades: "especialidade",
  "Convênios aceitos": "convenio",
  Serviços: "servico",
  "Linha de produtos": "produto",
  "Exames oferecidos": "exame",
  "Rede credenciada": "rede_credenciada",
};

function tipoDaLista(nome) {
  const tipo = TIPOS_DE_LISTA[nome];
  if (!tipo) throw new Error(`Lista desconhecida: "${nome}". Opções: ${Object.keys(TIPOS_DE_LISTA).join(", ")}`);
  return tipo;
}

// Abas Vagas e as listas de cada tipo (Atendimento, Serviços, Exames...) da página
class PaginaInstituicaoPage {

  // ---------- Vagas ----------
  vaga(titulo) {
    return cy.contains(v.item, titulo);
  }

  validarAvisoDeVagasSemVerificacao(texto) {
    cy.get(v.avisoNaoVerificada).should("be.visible").and("have.text", texto);
    cy.get(v.publicar).should("not.be.visible");
  }

  abrirPublicacaoDeVaga() {
    cy.get(v.publicar).should("be.visible").click();
  }

  abrirEdicaoDaVaga(titulo) {
    this.vaga(titulo).find(v.editar).click();
  }

  validarVaga(titulo, status, textos = []) {
    this.vaga(titulo).should("be.visible");
    if (status) this.vaga(titulo).find("span.rounded-full").first().should("have.text", status);
    textos.forEach((texto) => this.vaga(titulo).should("contain.text", texto));
  }

  validarVagaAusente(titulo) {
    cy.get(v.lista).should("not.contain.text", titulo);
  }

  validarSemVagas() {
    cy.get(v.lista).should("have.text", "Nenhuma vaga publicada ainda.");
  }

  alternarStatusDaVaga(titulo) {
    cy.intercept({ method: "PUT", pathname: /\/api\/web\/institutions\/\d+\/jobs\/\d+$/ }).as("statusDaVaga");
    this.vaga(titulo).find(v.abrirOuFechar).click();
    return cy.wait("@statusDaVaga");
  }

  excluirVaga(titulo) {
    cy.intercept({ method: "DELETE", pathname: /\/api\/web\/institutions\/\d+\/jobs\/\d+$/ }).as("excluirVaga");
    this.vaga(titulo).find(v.excluir).click();
    AppPage.confirmarDialogo();
    return cy.wait("@excluirVaga");
  }

  abrirCandidatos(titulo) {
    cy.intercept({ method: "GET", pathname: /\/jobs\/\d+\/applications$/ }).as("candidatosDaVaga");
    this.vaga(titulo).find(v.candidatos).click();
    return cy.wait("@candidatosDaVaga");
  }

  validarBotaoDeCandidatos(titulo, texto) {
    this.vaga(titulo).find(v.candidatos).should("contain.text", texto);
  }

  candidato(idVaga, nome) {
    return cy.contains(`${v.painelCandidatos(idVaga)} > div`, nome);
  }

  validarPainelDeCandidatos(idVaga, texto) {
    cy.get(v.painelCandidatos(idVaga)).should("have.text", texto);
  }

  mudarStatusDoCandidato(idVaga, nome, rotulo) {
    cy.intercept({ method: "PUT", pathname: /\/applications\/\d+$/ }).as("statusDoCandidato");
    this.candidato(idVaga, nome).find("select").select(rotulo);
    return cy.wait("@statusDoCandidato");
  }

  // O site pede a mensagem numa caixa do navegador (window.prompt): null = cancelar
  candidatarComMensagem(titulo, mensagem) {
    cy.window().then((win) => cy.stub(win, "prompt").returns(mensagem).as("caixaDeMensagem"));
    cy.intercept({ method: "POST", pathname: /\/jobs\/\d+\/apply$/ }, cy.spy().as("envioDeCandidatura")).as("candidatura");
    this.vaga(titulo).find(v.candidatar).click();
    cy.get("@caixaDeMensagem").should("have.been.calledOnceWith", "Mensagem para a instituição (opcional):");
  }

  esperarCandidatura() {
    return cy.wait("@candidatura");
  }

  validarCandidaturaNaoEnviada() {
    cy.get("@envioDeCandidatura").should("not.have.been.called");
  }

  validarCandidaturaEnviada(titulo, status) {
    this.vaga(titulo).should("contain.text", "Candidatura enviada").and("contain.text", status);
    this.vaga(titulo).find(v.candidatar).should("not.exist");
  }

  validarSemGestaoDeVagas(titulo) {
    cy.get(v.caixaPublicar).should("not.be.visible");
    [v.candidatos, v.editar, v.abrirOuFechar, v.excluir].forEach((seletor) =>
      this.vaga(titulo).find(seletor).should("not.exist")
    );
  }

  validarGestaoDeVagas(titulo) {
    cy.get(v.publicar).should("be.visible");
    [v.candidatos, v.editar, v.abrirOuFechar, v.excluir].forEach((seletor) =>
      this.vaga(titulo).find(seletor).should("be.visible")
    );
  }

  // ---------- Listas simples ----------
  secao(nomeDaLista) {
    return cy.get(l.secao(tipoDaLista(nomeDaLista)));
  }

  adicionarNaLista(nomeDaLista, nome, descricao) {
    const tipo = tipoDaLista(nomeDaLista);
    cy.intercept("POST", "**/api/web/institutions/*/list-items").as("adicionarNaLista");
    cy.get(l.nome(tipo)).type(nome);
    if (descricao) cy.get(l.descricao(tipo)).type(descricao);
    cy.get(l.secao(tipo)).find(l.adicionar).click();
    return cy.wait("@adicionarNaLista");
  }

  adicionarNaListaSemNome(nomeDaLista) {
    const tipo = tipoDaLista(nomeDaLista);
    cy.intercept("POST", "**/api/web/institutions/*/list-items", cy.spy().as("envioDeItem"));
    cy.get(l.secao(tipo)).find(l.adicionar).click();
  }

  validarNadaEnviadoNaLista() {
    cy.get("@envioDeItem").should("not.have.been.called");
  }

  itemDaLista(nomeDaLista, nome) {
    return this.secao(nomeDaLista).contains(l.item, nome);
  }

  validarItemDaLista(nomeDaLista, nome, descricao) {
    this.secao(nomeDaLista).find("h3").should("have.text", nomeDaLista);
    this.itemDaLista(nomeDaLista, nome).find("p").first().should("have.text", nome);
    if (descricao) this.itemDaLista(nomeDaLista, nome).find("p").eq(1).should("have.text", descricao);
  }

  removerDaLista(nomeDaLista, nome) {
    cy.intercept("DELETE", "**/api/web/institutions/*/list-items/*").as("removerDaLista");
    this.itemDaLista(nomeDaLista, nome).find(l.remover).click();
    AppPage.confirmarDialogo();
    return cy.wait("@removerDaLista");
  }

  validarListaVazia(nomeDaLista) {
    this.secao(nomeDaLista).should("contain.text", "Nenhum item cadastrado ainda.");
    this.secao(nomeDaLista).find(l.item).should("not.exist");
  }

  validarListaSomenteLeitura(nomeDaLista) {
    const tipo = tipoDaLista(nomeDaLista);
    cy.get(l.nome(tipo)).should("not.exist");
    cy.get(l.secao(tipo)).find(l.adicionar).should("not.exist");
    cy.get(l.secao(tipo)).find(l.remover).should("not.exist");
  }

  // ---------- Corpo clínico ----------
  adicionarProfissional(dados) {
    cy.intercept("POST", "**/api/web/institutions/*/clinical-staff").as("adicionarProfissional");
    Object.entries(dados).forEach(([campo, valor]) => {
      const seletor = cc.campos[campo];
      if (!seletor) throw new Error(`Campo desconhecido: "${campo}"`);
      if (valor) cy.get(seletor).type(valor);
    });
    cy.get(cc.adicionar).click();
    return cy.wait("@adicionarProfissional");
  }

  adicionarProfissionalSemNome(especialidade) {
    cy.intercept("POST", "**/api/web/institutions/*/clinical-staff", cy.spy().as("envioDeProfissional"));
    cy.get(cc.campos.especialidade).type(especialidade);
    cy.get(cc.adicionar).click();
  }

  validarNadaEnviadoDeProfissional() {
    cy.get("@envioDeProfissional").should("not.have.been.called");
  }

  profissional(nome) {
    return cy.contains(cc.item, nome);
  }

  validarProfissional(nome, detalhes) {
    this.profissional(nome).find("p").first().should("have.text", nome);
    if (detalhes) this.profissional(nome).find("p").eq(1).should("have.text", detalhes);
  }

  validarCamposDoProfissionalLimpos() {
    Object.values(cc.campos).forEach((seletor) => cy.get(seletor).should("have.value", ""));
  }

  removerProfissional(nome) {
    cy.intercept("DELETE", "**/api/web/institutions/*/clinical-staff/*").as("removerProfissional");
    this.profissional(nome).find(cc.remover).click();
    AppPage.confirmarDialogo();
    return cy.wait("@removerProfissional");
  }

  validarCorpoClinicoVazio() {
    cy.get(cc.lista).should("have.text", "Nenhum profissional cadastrado ainda.");
  }

  validarCorpoClinicoSomenteLeitura() {
    cy.get(cc.caixa).should("not.be.visible");
    cy.get(cc.lista).find(cc.remover).should("not.exist");
  }
}

export default new PaginaInstituicaoPage();
