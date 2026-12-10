import { CadastroElements as el } from "../elements/CadastroElements";
import { dataNascimento, resolverCpf } from "../utils/dados";

function preencher(seletor, valor) {
  cy.get(seletor).clear();
  if (valor) cy.get(seletor).type(valor);
}

class CadastroPage {
  validarTelaCadastro() {
    cy.get(el.visaoCadastro).should("be.visible");
  }

  validarCadastroNaoAberto() {
    cy.get(el.visaoCadastro).should("not.be.visible");
  }

  validarEtapa(numero, nome) {
    cy.get(el.rotuloEtapa).should("have.text", `Etapa ${numero} de 7`);
    cy.get(el.nomeEtapa).should("have.text", nome);
  }

  avancar() {
    cy.get(el.botaoAvancar).click();
  }

  voltar() {
    cy.get(el.botaoVoltar).click();
  }

  // ---------- Etapa 1 - Conta ----------
  preencherConta({ nome, email, senha, confirmacao }) {
    preencher(el.campoNome, nome);
    preencher(el.campoEmail, email);
    preencher(el.campoSenha, senha);
    preencher(el.campoConfirmarSenha, confirmacao);
  }

  // ---------- Etapa 2 - Dados pessoais ----------
  preencherDadosPessoais({ telefone, nascimento, cidade, cpf }) {
    preencher(el.campoTelefone, telefone);
    const data = dataNascimento(nascimento);
    cy.get(el.campoNascimento).clear();
    if (data) cy.get(el.campoNascimento).type(data);
    preencher(el.campoCidade, cidade);
    preencher(el.campoCpf, resolverCpf(cpf));
  }

  validarMascaraTelefone(esperado) {
    cy.get(el.campoTelefone).should("have.value", esperado);
  }

  validarMascaraCpf(esperado) {
    cy.get(el.campoCpf).should("have.value", esperado);
  }

  digitarTelefone(valor) {
    preencher(el.campoTelefone, valor);
  }

  digitarCpf(valor) {
    preencher(el.campoCpf, valor);
  }

  // ---------- Etapa 3 - Profissional ----------
  selecionarPrimeiraProfissao() {
    cy.get(`${el.selectProfissao} option`).should("have.length.greaterThan", 1);
    cy.get(el.selectProfissao).select(1);
  }

  preencherNumeroRegistro(numero) {
    preencher(el.campoNumeroRegistro, numero);
  }

  validarNumeroRegistro(esperado) {
    cy.get(el.campoNumeroRegistro).should("have.value", esperado);
  }

  // ---------- Etapa 5 - Competências ----------
  adicionarCompetencia(competencia) {
    cy.get(el.campoCompetencia).type(`${competencia}{enter}`);
  }

  validarCompetenciaAdicionada(competencia) {
    cy.get(el.chipsCompetencias).should("contain.text", competencia);
  }

  // ---------- Etapa 6 - Fotos / Termos ----------
  validarBotaoCriarContaDesabilitado() {
    cy.get(el.botaoAvancar).should("be.disabled").and("have.text", "Criar conta");
  }

  validarBotaoCriarContaHabilitado() {
    cy.get(el.botaoAvancar).should("be.enabled").and("have.text", "Criar conta");
  }

  aceitarTermos() {
    cy.get(el.checkboxTermos).check();
  }

  // ---------- Etapa 7 - Verificação (2FA) ----------
  // Lê a chave exibida na tela (a mesma que o usuário digitaria no app autenticador) e gera o código
  obterSegredo2FA() {
    cy.get(el.conteudo2FA).should("be.visible");
    return cy.get(el.segredo2FA).invoke("text").should("match", /^[A-Z2-7]{16,}$/);
  }

  confirmarCodigo2FA(codigo) {
    cy.get(el.campoCodigo2FA).clear();
    cy.get(el.campoCodigo2FA).type(codigo);
    cy.get(el.botaoConfirmar2FA).click();
  }
}

export default new CadastroPage();
