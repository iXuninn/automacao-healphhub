import { Given, When, Then, After } from "@badeball/cypress-cucumber-preprocessor";
import PublicasPage from "../pages/PublicasPage";
import BuscaPage from "../pages/BuscaPage";
import { criarPessoaComPaginasPublicas } from "../api/ContaApi";

const CHAVE_PESSOA_PUBLICA = "pessoaComPaginasPublicas";

// Mensagens do formulário de contato enviadas no cenário: apagadas do banco local no fim.
// Contra um site que não é local a limpeza não roda (o banco só é acessado em localhost).
let enviouContato = false;

After(() => {
  if (!enviouContato) return;
  enviouContato = false;
  if (!/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?/.test(Cypress.config("baseUrl"))) return;
  cy.task("bancoApagarRelatosDeTeste", null, { log: false });
});

// Texto único para achar a mensagem no banco, se precisar
function marca() {
  return `[Automação] ${new Date().toLocaleString("pt-BR")}`;
}

Given("que acesso a página pública {string}", (caminho) => {
  PublicasPage.acessar(caminho);
});

Then("devo ver o título {string}", (titulo) => {
  PublicasPage.validarTitulo(titulo);
});

Then("a página deve ter conteúdo", () => {
  PublicasPage.validarConteudo();
});

Then("o servidor deve responder {int} para {string}", (status, caminho) => {
  PublicasPage.validarStatusHttp(caminho, status);
});

// ---------- FAQ ----------
When("clico na pergunta {int} do FAQ", (indice) => {
  PublicasPage.clicarNaPergunta(indice);
});

Then("a resposta da pergunta {int} deve estar aberta", (indice) => {
  PublicasPage.validarPerguntaAberta(indice, true);
});

Then("a resposta da pergunta {int} deve estar fechada", (indice) => {
  PublicasPage.validarPerguntaAberta(indice, false);
});

// ---------- Contato ----------
When("preencho o formulário de contato com dados válidos", () => {
  PublicasPage.preencherContato({
    nome: "Teste Automação",
    email: "automacao.contato@exemplo.com",
    assunto: marca(),
    mensagem: "Mensagem enviada pela automação de testes do HealphHub.",
  });
});

When("preencho o formulário de contato com o nome {string}", (nome) => {
  PublicasPage.preencherContato({
    nome,
    email: "automacao.contato@exemplo.com",
    mensagem: "Mensagem enviada pela automação de testes do HealphHub.",
  });
});

When("preencho o formulário de contato com o email {string}", (email) => {
  PublicasPage.preencherContato({
    nome: "Teste Automação",
    email,
    mensagem: "Mensagem enviada pela automação de testes do HealphHub.",
  });
});

When("preencho o formulário de contato sem a mensagem", () => {
  PublicasPage.preencherContato({ nome: "Teste Automação", email: "automacao.contato@exemplo.com" });
});

When("envio o formulário de contato", () => {
  enviouContato = true;
  PublicasPage.enviarContato();
});

Then("devo ver a confirmação de mensagem enviada", () => {
  PublicasPage.validarContatoEnviado();
});

Then("devo ver o erro do contato {string}", (mensagem) => {
  PublicasPage.validarErroContato(mensagem);
});

Then("o campo {string} do contato deve ser recusado pelo navegador", (campo) => {
  PublicasPage.validarCampoInvalido(campo);
});

// ---------- Feedback ----------
When("dou a nota {int} no feedback", (nota) => {
  PublicasPage.escolherNota(nota);
});

When("escolho a categoria {string} no feedback", (categoria) => {
  PublicasPage.escolherCategoria(categoria);
});

When("escrevo o feedback {string}", (texto) => {
  PublicasPage.escreverFeedback(texto);
});

When("escrevo um feedback válido", () => {
  PublicasPage.escreverFeedback(`${marca()} Feedback enviado pela automação de testes.`);
});

When("envio o feedback", () => {
  PublicasPage.enviarFeedback();
});

Then("devo ver a confirmação de feedback enviado", () => {
  PublicasPage.validarFeedbackEnviado();
});

Then("devo ver o erro do feedback {string}", (mensagem) => {
  PublicasPage.validarErroFeedback(mensagem);
});

// ---------- Transparência ----------
Given("que acesso a página de transparência", () => {
  PublicasPage.acessarTransparencia();
});

Then("devo ver o relatório de transparência carregado", () => {
  PublicasPage.validarRelatorioCarregado();
});

// ---------- Perfil e comunidade públicos ----------
// Pessoa criada uma vez por execução (via API), com URL personalizada, bio e comunidade.
// Precisa vir ANTES do login: o cadastro pela API troca os cookies do navegador.
Given("que existe uma pessoa com perfil e comunidade públicos", () => {
  cy.task("obterDado", CHAVE_PESSOA_PUBLICA, { log: false }).then((pessoa) => {
    if (pessoa) return cy.wrap(pessoa, { log: false }).as("pessoaPublica");
    return criarPessoaComPaginasPublicas().then((nova) => {
      cy.task("guardarDado", { chave: CHAVE_PESSOA_PUBLICA, valor: nova }, { log: false });
      cy.wrap(nova, { log: false }).as("pessoaPublica");
    });
  });
});

// Sem esperar a tradução: no 404 dentro de /in/ o script dela não carrega (bug B-02 no mapa)
Given("que abro o endereço {string} sem login", (caminho) => {
  PublicasPage.abrirPaginaGerada(caminho);
});

When("abro o perfil público dessa pessoa", () => {
  cy.get("@pessoaPublica").then(({ usuario }) => PublicasPage.abrirPaginaGerada(`/in/${usuario}`));
});

Then("devo ver o nome e a bio dessa pessoa na página pública", () => {
  cy.get("@pessoaPublica").then(({ nome, bio, usuario }) => {
    PublicasPage.validarPaginaGerada({ nome, texto: bio, convite: "Entrar no HealphHub para ver o perfil completo" });
    PublicasPage.validarEnderecoCanonico(`/in/${usuario}`);
  });
});

When("abro a página pública da comunidade dessa pessoa", () => {
  cy.get("@pessoaPublica").then(({ comunidade }) => PublicasPage.abrirPaginaGerada(`/comunidade/${comunidade.slug}`));
});

Then("devo ver o nome e a descrição da comunidade na página pública", () => {
  cy.get("@pessoaPublica").then(({ comunidade }) => {
    PublicasPage.validarPaginaGerada({
      nome: comunidade.nome,
      texto: comunidade.descricao,
      convite: "Entrar no HealphHub para ver a comunidade completa",
    });
    PublicasPage.validarMembrosDaComunidade("1 membro");
    PublicasPage.validarEnderecoCanonico(`/comunidade/${comunidade.slug}`);
  });
});

// Logado, o mesmo endereço /in/usuario abre o perfil dentro do app (não a página leve)
When("abro o endereço do perfil dessa pessoa", () => {
  cy.get("@pessoaPublica").then(({ usuario }) => cy.visit(`/in/${usuario}`));
});

Then("devo ver o perfil dessa pessoa dentro do app", () => {
  cy.get("@pessoaPublica").then(({ nome }) => BuscaPage.validarPerfilPublico(nome));
});

// ---------- Login / convite de grupo ----------
Then("devo ver a tela de login", () => {
  PublicasPage.validarTelaDeLogin();
});

Then("o convite {string} deve ficar guardado para depois do login", (token) => {
  PublicasPage.validarConviteGuardado(token);
});
