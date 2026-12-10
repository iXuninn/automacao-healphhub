import { ConfiguracoesElements as el } from "../elements/ConfiguracoesElements";

// Nome da seção como aparece no menu lateral -> id usado no HTML
const SECOES = {
  Geral: "geral",
  "Segurança e login": "seguranca",
  Privacidade: "privacidade",
  Idioma: "idioma",
  "Tela e Acessibilidade": "acessibilidade",
};

// Tamanho como aparece na tela -> botão e classe aplicada ao <html>
const TAMANHOS_FONTE = {
  Pequeno: { botao: "small", classe: "text-sm" },
  Médio: { botao: "medium", classe: "text-base" },
  Grande: { botao: "large", classe: "text-lg" },
};

function idDaSecao(nome) {
  const id = SECOES[nome];
  if (!id) throw new Error(`Seção desconhecida: "${nome}". Opções: ${Object.keys(SECOES).join(", ")}`);
  return id;
}

class ConfiguracoesPage {
  validarTelaAberta(email) {
    cy.get(el.tela).should("be.visible");
    cy.get(el.secao("geral")).should("be.visible");
    cy.get(el.nomeGeral).should("not.be.empty");
    cy.get(el.emailGeral).should("have.text", email);
  }

  abrirSecao(nome) {
    cy.contains(el.menuSecoes, nome).click();
  }

  validarSecaoAberta(nome) {
    const id = idDaSecao(nome);
    cy.get(el.secao(id)).should("be.visible").and("not.be.empty");
    cy.contains(el.menuSecoes, nome).should("have.class", "font-semibold");
    Object.values(SECOES)
      .filter((outra) => outra !== id)
      .forEach((outra) => cy.get(el.secao(outra)).should("not.be.visible"));
  }

  // ---------- Alterar senha (só validações: a senha real nunca é trocada) ----------
  abrirAlteracaoDeSenha() {
    cy.get(el.botaoAlterarSenha).click();
    cy.get(el.painelSenha).should("be.visible");
  }

  preencherAlteracaoDeSenha({ atual, nova, confirmacao }) {
    [
      [el.campoSenhaAtual, atual],
      [el.campoNovaSenha, nova],
      [el.campoConfirmarSenha, confirmacao],
    ].forEach(([campo, valor]) => {
      cy.get(campo).clear();
      if (valor) cy.get(campo).type(valor, { log: false, delay: 0 });
    });
  }

  clicarSalvarSenha() {
    cy.get(el.botaoSalvarSenha).click();
  }

  validarErroSenha(mensagem) {
    cy.get(el.erroSenha).should("be.visible").and("have.text", mensagem);
  }

  validarStatusDoisFatoresCarregado() {
    cy.get(el.statusDoisFatores).should("be.visible").and("not.contain", "Verificando status");
  }

  // ---------- Privacidade / Idioma ----------
  validarIdiomaSelecionado(valor) {
    cy.get(el.seletorIdioma).should("be.visible").and("have.value", valor);
  }

  // Escolhe a opção pelo texto e espera o PUT /users/me salvar
  escolherVisibilidadePerfil(opcao) {
    cy.intercept("PUT", "**/api/web/users/me").as("salvarVisibilidade");
    cy.get(el.seletorVisibilidadePerfil).select(opcao);
    cy.wait("@salvarVisibilidade").its("response.statusCode").should("eq", 200);
    cy.get(el.erroVisibilidade).should("not.be.visible");
  }

  validarVisibilidadeSelecionada(opcao) {
    cy.get(el.seletorVisibilidadePerfil).find("option:selected").should("have.text", opcao);
  }

  lerVisibilidadeAtual() {
    return cy.get(el.seletorVisibilidadePerfil).find("option:selected").invoke("text");
  }

  // ---------- Excluir conta (só validações: a exclusão real é bloqueada na rede) ----------
  abrirExclusaoDeConta() {
    // Trava de segurança: se a validação da tela falhar, a exclusão NUNCA chega ao servidor
    cy.intercept("DELETE", "**/api/web/users/me", {
      statusCode: 418,
      body: { error: "Bloqueado pela automação" },
    }).as("excluirConta");
    cy.get(el.botaoExcluirConta).click();
    cy.get(el.painelExcluirConta).should("be.visible");
  }

  preencherExclusaoDeConta({ senha, confirmacao }) {
    if (senha) cy.get(el.campoSenhaExclusao).type(senha, { log: false, delay: 0 });
    if (confirmacao) cy.get(el.campoConfirmacaoExclusao).type(confirmacao, { delay: 0 });
  }

  clicarExcluirDefinitivamente() {
    cy.get(el.botaoConfirmarExclusao).click();
  }

  validarErroExclusao(mensagem) {
    cy.get(el.erroExclusao).should("be.visible").and("have.text", mensagem);
    cy.get("@excluirConta.all").should("have.length", 0);
  }

  // ---------- Idioma da conta ----------
  escolherIdioma(valor) {
    cy.intercept("PUT", "**/api/web/users/me").as(`salvarIdioma${valor}`);
    cy.get(el.seletorIdioma).select(valor);
    cy.wait(`@salvarIdioma${valor}`).then(({ request, response }) => {
      expect(request.body.languagePreference, "idioma enviado").to.eq(valor);
      expect(response.statusCode).to.eq(200);
    });
    cy.get(el.erroIdioma).should("not.be.visible");
  }

  validarTituloDoIdioma(texto) {
    cy.get(el.tituloIdioma).should("have.text", texto);
  }

  // ---------- Sugestões do Plus ----------
  lerSugestoesPlus() {
    return cy.get(el.chaveSugestoesPlus).then(($chave) => $chave.prop("checked"));
  }

  alternarSugestoesPlus() {
    cy.intercept("PUT", "**/api/web/users/me/plus-nudges").as("salvarPlus");
    cy.get(el.chaveSugestoesPlus).click();
    cy.wait("@salvarPlus").its("response.statusCode").should("eq", 200);
  }

  validarSugestoesPlus(ligadas) {
    cy.get(el.chaveSugestoesPlus).should(ligadas ? "be.checked" : "not.be.checked");
  }

  // ---------- Exportar meus dados ----------
  exportarDados() {
    cy.get(el.botaoExportarDados).click();
  }

  // O arquivo tem dados pessoais da conta: é conferido e apagado logo em seguida
  validarArquivoExportado(email) {
    const arquivo = `${Cypress.config("downloadsFolder")}/healphhub-meus-dados.json`;
    cy.readFile(arquivo, { timeout: 15000, log: false }).then((dados) => {
      expect(dados, "seções exportadas").to.include.all.keys("exportedAt", "profile", "posts", "comments", "savedItems");
      expect(dados.profile.email, "email da conta exportada").to.eq(email);
    });
    cy.task("apagarArquivo", arquivo, { log: false });
  }

  // ---------- Confirmação de email ----------
  validarAvisoEmailNaoConfirmado() {
    cy.get(el.avisoEmailNaoConfirmado).should("be.visible").and("contain", "Seu e-mail ainda não foi confirmado.");
  }

  reenviarCodigoEmail() {
    cy.intercept("POST", "**/api/web/auth/resend-verification").as("reenviarCodigo");
    cy.get(el.botaoReenviarCodigo).click();
    cy.wait("@reenviarCodigo").its("response.statusCode").should("eq", 200);
  }

  validarCodigoEnviado() {
    cy.get(el.mensagemCodigoEnviado).should("be.visible").and("have.text", "Código enviado — confira seu e-mail.");
  }

  confirmarEmailComCodigo(codigo) {
    cy.intercept("POST", "**/api/web/auth/verify-email").as("confirmarEmail");
    cy.get(el.campoCodigoEmail).clear();
    if (codigo) cy.get(el.campoCodigoEmail).type(codigo, { delay: 0 });
    cy.get(el.botaoConfirmarEmail).click();
  }

  validarErroConfirmacaoEmail(mensagem) {
    cy.get(el.erroConfirmacaoEmail).should("be.visible").and("have.text", mensagem);
    cy.get(el.avisoEmailNaoConfirmado).should("be.visible");
  }

  validarConfirmacaoNaoEnviada() {
    cy.get("@confirmarEmail.all").should("have.length", 0);
  }

  // ---------- Tela e Acessibilidade ----------
  escolherTamanhoDaFonte(tamanho) {
    cy.get(el.botaoFonte(TAMANHOS_FONTE[tamanho].botao)).click();
  }

  validarTamanhoDaFonte(tamanho) {
    const { botao, classe } = TAMANHOS_FONTE[tamanho];
    cy.get("html").should("have.class", classe);
    Object.values(TAMANHOS_FONTE)
      .filter((outro) => outro.classe !== classe)
      .forEach((outro) => cy.get("html").should("not.have.class", outro.classe));
    // O botão escolhido fica destacado
    cy.get(el.botaoFonte(botao)).should("have.class", "shadow");
  }

  // Por enquanto o modo daltônico só confirma a escolha num alerta do navegador
  escolherModoDaltonismo(modo) {
    cy.window().then((win) => cy.stub(win, "alert").as("alerta"));
    cy.get(el.seletorDaltonismo).select(modo);
  }

  validarAlerta(texto) {
    cy.get("@alerta").should("have.been.calledOnceWith", texto);
  }

  validarOpcoesVisibilidadePerfil(opcoes) {
    cy.get(el.seletorVisibilidadePerfil)
      .should("be.visible")
      .find("option")
      .then(($opcoes) => {
        expect([...$opcoes].map((o) => o.textContent.trim())).to.deep.eq(opcoes);
      });
  }
}

export default new ConfiguracoesPage();
