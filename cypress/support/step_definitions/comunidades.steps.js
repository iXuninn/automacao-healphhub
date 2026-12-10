import { After, Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import AppPage from "../pages/AppPage";
import ComunidadesPage from "../pages/ComunidadesPage";
import ComunidadePaginaPage from "../pages/ComunidadePaginaPage";
import { PESSOA, pessoaCriaComunidade, pessoaEntraNaComunidade, pessoaPublicaNaComunidade } from "../api/PessoaApi";

// Toda comunidade dos testes começa com "[Automação]". No fim, apago as que a conta de teste criou e
// saio das que participa (as criadas pela outra pessoa somem quando ela apaga a conta).
const PREFIXO = "[Automação]";
const ORIGEM = () => ({ Origin: Cypress.config("baseUrl") });
const DESCRICAO = "Comunidade criada pelos testes automatizados.";

After({ tags: "@comunidades" }, () => {
  cy.request({ url: "/api/web/communities", log: false })
    .its("body.communities")
    .then((comunidades) => {
      comunidades
        .filter((comunidade) => (comunidade.name || "").startsWith(PREFIXO))
        .forEach((comunidade) => {
          const base = `/api/web/communities/${comunidade.id}`;
          if (comunidade.isCreator) {
            cy.request({ method: "DELETE", url: base, headers: ORIGEM(), log: false });
          } else if (comunidade.isMember) {
            cy.request({ method: "POST", url: `${base}/leave`, headers: ORIGEM(), log: false });
          }
        });
    });
});

// ---------- Diretório ----------
When("abro a tela de Comunidades", () => {
  ComunidadesPage.prepararCarregamento();
  AppPage.navegarPara("Comunidades");
  ComunidadesPage.esperarCarregamento();
});

Then("devo ver o diretório de comunidades com as abas Seu Feed, Descobrir e Perto de você", () => {
  ComunidadesPage.validarDiretorio();
});

When("abro a aba {string} das comunidades", (aba) => {
  ComunidadesPage.abrirAba(aba);
});

Then("devo ver a aba {string} das comunidades com o título {string}", (aba, titulo) => {
  ComunidadesPage.validarAbaAberta(aba, titulo);
});

When("pesquiso {string} nas comunidades", (termo) => {
  ComunidadesPage.buscar(termo);
});

Then("a comunidade {string} deve aparecer na barra lateral", (nome) => {
  ComunidadesPage.validarBuscaMostra(nome);
});

Then("a comunidade {string} não deve aparecer na barra lateral", (nome) => {
  ComunidadesPage.validarBuscaEsconde(nome);
});

Then("devo ver a comunidade {string} na lista Você administra", (nome) => {
  ComunidadesPage.validarNaListaAdministro(nome);
});

Then("a comunidade {string} não deve aparecer na lista Você administra", (nome) => {
  ComunidadesPage.validarForaDaListaAdministro(nome);
});

// ---------- Criar ----------
When("crio a comunidade {string} com a descrição {string} e o segmento {string}", (nome, descricao, segmento) => {
  ComunidadesPage.abrirCriacao();
  ComunidadesPage.preencherCriacao({ nome, descricao, segmento });
  ComunidadesPage.confirmarCriacao().then((comunidade) => cy.wrap(comunidade, { log: false }).as("comunidade"));
});

Then("a janela de criação deve fechar", () => {
  ComunidadesPage.validarModalCriacaoFechado();
});

const CAMPOS_CRIACAO = { nome: "nome", descrição: "descricao", segmento: "segmento" };

When("tento criar uma comunidade sem o campo {string}", (campo) => {
  const dados = { nome: `${PREFIXO} Comunidade incompleta`, descricao: DESCRICAO, segmento: "Medicina" };
  delete dados[CAMPOS_CRIACAO[campo]];
  ComunidadesPage.abrirCriacao();
  ComunidadesPage.preencherCriacao(dados);
  ComunidadesPage.confirmarCriacaoSemEnviar();
});

Then("nenhuma comunidade deve ser criada", () => {
  ComunidadesPage.validarNadaEnviado();
});

When("abro a criação de comunidade", () => {
  ComunidadesPage.abrirCriacao();
});

When("escolho o modelo {string}", (modelo) => {
  ComunidadesPage.usarModelo(modelo);
});

Then("os campos devem ficar com nome {string}, segmento {string} e descrição {string}", (nome, segmento, descricao) => {
  ComunidadesPage.validarCamposPreenchidos({ nome, segmento, descricao });
});

// ---------- Comunidade pronta (pela API) ----------
Given("que administro a comunidade {string}", (nome) => {
  cy.request({
    method: "POST",
    url: "/api/web/communities",
    body: { name: nome, description: DESCRICAO, segment: "Medicina", visibility: "Pública" },
    headers: ORIGEM(),
    log: false,
  }).then(({ body }) => cy.wrap(body.community, { log: false }).as("comunidade"));
});

Given("que a comunidade exige aprovação das publicações", () => {
  cy.get("@comunidade").then(({ id, name }) => {
    cy.request({
      method: "PUT",
      url: `/api/web/communities/${id}`,
      body: { name, requirePostApproval: true },
      headers: ORIGEM(),
      log: false,
    });
  });
});

Given("que essa pessoa criou a comunidade {string}", (nome) => {
  pessoaCriaComunidade(PESSOA, nome).then((comunidade) => cy.wrap(comunidade, { log: false }).as("comunidade"));
});

Given("que essa pessoa participa da comunidade", () => {
  cy.get("@comunidade").then(({ id }) => pessoaEntraNaComunidade(PESSOA, id));
});

Given("que essa pessoa publicou {string} na comunidade", (texto) => {
  cy.get("@comunidade").then(({ id }) =>
    pessoaPublicaNaComunidade(PESSOA, id, texto).then((post) => {
      expect(post.approval_status, "publicação dela").to.eq("pending");
      cy.wrap(post.id, { log: false }).as("publicacaoDela");
    })
  );
});

// ---------- Página da comunidade ----------
When("abro a página dessa comunidade", () => {
  cy.get("@comunidade").then(({ slug }) => ComunidadePaginaPage.abrirPeloEndereco(slug));
});

When("abro essa comunidade pela lista Você administra", () => {
  cy.get("@comunidade").then(({ name }) => ComunidadesPage.abrirDaListaAdministro(name));
});

Then("devo ver a página da comunidade com meu papel de {string}", (papel) => {
  cy.get("@comunidade").then(({ name, segment, slug }) => {
    ComunidadePaginaPage.validarCabecalho({ nome: name, segmento: segment, descricao: DESCRICAO, papel, membros: "1 membro" });
    ComunidadePaginaPage.validarEndereco(slug);
  });
});

When("abro a aba {string} da comunidade", (aba) => {
  ComunidadePaginaPage.abrirAba(aba);
});

Then("devo ver a aba {string} da comunidade com o aviso {string}", (aba, aviso) => {
  ComunidadePaginaPage.validarAbaAberta(aba, aviso);
});

When("publico {string} na comunidade", (texto) => {
  ComunidadePaginaPage.publicar(texto).then((id) => cy.wrap(id, { log: false }).as("minhaPublicacao"));
});

Then("devo ver a publicação {string} no feed da comunidade", (texto) => {
  cy.get("@minhaPublicacao").then((id) => ComunidadePaginaPage.validarPublicacao(id, texto));
});

Then("devo ver a publicação dela aguardando aprovação", () => {
  cy.get("@publicacaoDela").then((id) => ComunidadePaginaPage.validarPublicacaoPendente(id));
});

When("aprovo a publicação dela", () => {
  cy.get("@publicacaoDela").then((id) => ComunidadePaginaPage.aprovar(id));
});

Then("a publicação {string} dela deve aparecer aprovada", (texto) => {
  cy.get("@publicacaoDela").then((id) => ComunidadePaginaPage.validarPublicacaoAprovada(id, texto));
});

// ---------- Participar / sair / compartilhar ----------
When("participo da comunidade {string} pelo cartão", (nome) => {
  ComunidadesPage.participarPeloCartao(nome);
});

Then("a comunidade {string} não deve aparecer em Descobrir", (nome) => {
  ComunidadesPage.validarForaDoDescobrir(nome);
});

Then("devo ver a comunidade {string} em Suas comunidades", (nome) => {
  ComunidadesPage.validarNaListaParticipo(nome);
});

Then("devo ver o botão {string} na comunidade", (botao) => {
  if (botao === "Sair da Comunidade") ComunidadePaginaPage.validarBotaoSair();
  else ComunidadePaginaPage.validarBotaoParticipar();
});

When("saio da comunidade", () => {
  ComunidadePaginaPage.sair();
});

When("compartilho a comunidade", () => {
  ComunidadePaginaPage.compartilhar();
});

Then("o link copiado deve ser o endereço da comunidade", () => {
  cy.get("@comunidade").then(({ slug }) => ComunidadePaginaPage.validarLinkCopiado(slug));
});

// ---------- Arquivos ----------
When("envio o arquivo {string} na comunidade", (arquivo) => {
  ComunidadePaginaPage.enviarArquivo(arquivo);
});

Then("devo ver o arquivo {string} enviado por mim", (arquivo) => {
  cy.window({ log: false }).then((win) => {
    const { name } = JSON.parse(win.localStorage.getItem("healphhub_user"));
    ComunidadePaginaPage.validarArquivo(arquivo, name);
  });
});

When("removo o arquivo {string} da comunidade", (arquivo) => {
  ComunidadePaginaPage.removerArquivo(arquivo);
  AppPage.confirmarDialogo();
  ComunidadePaginaPage.esperarArquivoRemovido();
});

Then("não deve haver arquivos na comunidade", () => {
  ComunidadePaginaPage.validarSemArquivos();
});

// ---------- Configurações ----------
When("abro as configurações da comunidade", () => {
  ComunidadePaginaPage.abrirConfiguracoes();
});

When("mudo o nome da comunidade para {string}", (nome) => {
  ComunidadePaginaPage.mudarNome(nome);
});

When("apago o nome da comunidade", () => {
  ComunidadePaginaPage.mudarNome("");
});

When("ativo a aprovação das publicações", () => {
  ComunidadePaginaPage.marcarAprovacao();
});

When("salvo as configurações da comunidade", () => {
  ComunidadePaginaPage.salvarConfiguracoes().then((corpo) => cy.wrap(corpo, { log: false }).as("configuracoesEnviadas"));
});

When("tento salvar as configurações da comunidade", () => {
  ComunidadePaginaPage.salvarConfiguracoesSemEnviar();
});

Then("nada deve ser salvo na comunidade", () => {
  ComunidadePaginaPage.validarConfiguracoesNaoEnviadas();
});

Then("a página da comunidade deve mostrar o nome {string}", (nome) => {
  ComunidadePaginaPage.validarModalConfiguracoesFechado();
  ComunidadePaginaPage.validarCabecalho({ nome });
});

Then("a aprovação das publicações deve ter sido ativada", () => {
  cy.get("@configuracoesEnviadas").its("requirePostApproval").should("eq", true);
});

When("torno essa pessoa administradora da comunidade", () => {
  cy.get("@pessoa").then(({ nome }) => ComunidadePaginaPage.adicionarAdmin(nome));
});

Then("ela deve aparecer entre os administradores", () => {
  cy.get("@pessoa").then(({ nome }) => ComunidadePaginaPage.validarAdmin(nome));
});

When("tiro essa pessoa dos administradores", () => {
  cy.get("@pessoa").then(({ nome }) => ComunidadePaginaPage.removerAdmin(nome));
});

Then("a comunidade não deve ter administradores além do dono", () => {
  ComunidadePaginaPage.validarSemAdmins();
});

When("excluo a comunidade", () => {
  ComunidadePaginaPage.clicarEmExcluir();
  AppPage.confirmarDialogo();
  ComunidadePaginaPage.esperarExclusao();
});
