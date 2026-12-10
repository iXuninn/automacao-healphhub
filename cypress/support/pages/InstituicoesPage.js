import el from "../elements/InstituicoesElements";
import AppPage from "./AppPage";

// Dados de uma instituição (GET /api/web/institutions/<id>), sem pegar /mine nem sub-rotas
const PAGINA = /\/api\/web\/institutions\/\d+$/;

const ABAS_DIRETORIO ={ "Seu Feed": "feed", Descobrir: "descobrir", "Perto de você": "perto" };

// Abas da página (texto da tela -> id)
const ABAS_PAGINA = {
  Feed: "feed",
  Organograma: "organograma",
  Vagas: "vagas",
  Atléticas: "atleticas",
  Cursos: "cursos",
  Arquivos: "arquivos",
  Ensalamento: "ensalamento",
  Atendimento: "atendimento",
  Serviços: "servicos",
  Produtos: "produtos",
  Exames: "exames",
  "Rede Credenciada": "rede-credenciada",
  Avaliações: "avaliacoes",
};

function idDaAbaPagina(nome) {
  const id = ABAS_PAGINA[nome];
  if (!id) throw new Error(`Aba da instituição desconhecida: "${nome}"`);
  return id;
}

class InstituicoesPage {
  // ---------- Diretório ----------
  // As listas são carregadas ao abrir a aba (ou já no carregamento da página): registro as rotas,
  // recarrego e espero as respostas
  abrirTela() {
    cy.intercept("GET", "**/api/web/institutions").as("instituicoes");
    cy.intercept("GET", "**/api/web/follows/mine*").as("instituicoesQueSigo");
    cy.reload();
    AppPage.navegarPara("Instituições");
    cy.wait("@instituicoes");
    cy.wait("@instituicoesQueSigo");
    cy.get(el.tela).should("be.visible");
  }

  abrirAba(nome) {
    cy.get(el.aba(ABAS_DIRETORIO[nome])).click();
    cy.get(el.conteudoAba(ABAS_DIRETORIO[nome])).should("be.visible");
  }

  cartaoDescobrir(nome) {
    return cy.contains(el.cartaoDescobrir, nome);
  }

  validarCartao(nome, textos) {
    this.cartaoDescobrir(nome).should("be.visible").within(() => {
      textos.forEach((texto) => cy.contains(texto).should("be.visible"));
    });
  }

  validarForaDoDescobrir(nome) {
    cy.get(el.gradeDescobrir).should("not.contain.text", nome);
  }

  // Só olha as instituições do cenário (o banco local pode ter outras)
  validarVisiveisNoDescobrir(todas, visiveis) {
    todas.forEach((nome) => {
      if (visiveis.includes(nome)) this.cartaoDescobrir(nome).should("be.visible");
      else cy.get(el.gradeDescobrir).then(($grade) => {
        const cartao = [...$grade.find(el.cartaoDescobrir)].find((item) => item.innerText.includes(nome));
        if (cartao) expect(Cypress.dom.isVisible(cartao), `${nome} visível`).to.be.false;
      });
    });
  }

  filtrarCategoria(nome) {
    cy.get(el.categoria[nome]).click();
    cy.get(el.categoria[nome]).should("have.class", "text-white");
  }

  buscar(texto) {
    cy.get(el.busca).clear();
    cy.get(el.busca).type(texto);
  }

  seguirPeloCartao(nome) {
    cy.intercept("POST", "**/api/web/follows").as("seguir");
    this.cartaoDescobrir(nome).find(el.botaoSeguirNoCartao).click();
    cy.wait("@seguir").its("response.statusCode").should("be.oneOf", [200, 201]);
  }

  validarNaLista(lista, nome) {
    cy.contains(`${lista === "administra" ? el.listaAdministro : el.listaSigo} ${el.linhaLateral}`, nome).should("be.visible");
  }

  // ---------- Criar instituição ----------
  abrirCriacao() {
    cy.get(el.botaoCriar).click();
    cy.get(el.modalCriar).should("be.visible");
  }

  preencherCriacao(dados) {
    Object.entries(dados).forEach(([campo, valor]) => {
      const seletor = el.campoCriar[campo];
      if (!seletor) throw new Error(`Campo de instituição desconhecido: "${campo}"`);
      if (valor === "") return; // campo deixado em branco
      cy.get(seletor).then(($campo) => {
        if ($campo.is("select")) {
          cy.get(seletor).select(valor);
        } else {
          cy.get(seletor).clear();
          cy.get(seletor).type(valor);
        }
      });
    });
  }

  declararRepresentante() {
    cy.get(el.declaracao).check();
  }

  // Devolve a requisição de criação
  salvarCriacao() {
    cy.intercept("POST", "**/api/web/institutions").as("criarInstituicao");
    cy.intercept({ method: "GET", pathname: PAGINA }).as("paginaInstituicao");
    cy.get(el.botaoSalvarCriar).click();
    return cy.wait("@criarInstituicao");
  }

  salvarCriacaoSemEnviar() {
    cy.intercept("POST", "**/api/web/institutions", cy.spy().as("envioDeInstituicao"));
    cy.get(el.botaoSalvarCriar).click();
  }

  validarErroCriacao(texto) {
    cy.get(el.erroCriar).should("be.visible").and("have.text", texto);
  }

  validarNadaEnviado() {
    cy.get("@envioDeInstituicao").should("not.have.been.called");
  }

  // ---------- Página da instituição ----------
  abrirPagina(nome) {
    cy.intercept({ method: "GET", pathname: PAGINA }).as("paginaInstituicao");
    cy.contains(`${el.cartaoDescobrir}, ${el.linhaLateral}`, nome).first().click();
    this.esperarPagina(nome);
  }

  esperarPagina(nome) {
    cy.wait("@paginaInstituicao");
    cy.get(el.pagina).should("be.visible");
    cy.get(el.nome).should("contain.text", nome);
  }

  // Endereço direto da página (/pagina/<url personalizada>)
  abrirPeloEndereco(caminho, nome) {
    cy.intercept({ method: "GET", pathname: /\/api\/web\/institutions\/(\d+|by-slug\/[^/]+)$/ }).as("paginaInstituicao");
    cy.visit(caminho);
    this.esperarPagina(nome);
  }

  validarEndereco(caminho) {
    cy.location("pathname").should("eq", caminho);
  }

  // Verificada: ícone de selo ao lado do nome. Senão, a etiqueta de status abaixo dele
  validarSelo(verificada) {
    cy.get(`${el.nome} .fa-circle-check`).should(verificada ? "exist" : "not.exist");
    if (!verificada) cy.get(el.seloVerificacao).should("contain.text", "Verificação pendente");
  }

  validarEtiquetaDeVerificacao(texto) {
    cy.get(el.seloVerificacao).should("contain.text", texto);
  }

  validarPagina(textos) {
    cy.get(el.pagina).within(() => {
      textos.forEach((texto) => cy.contains(texto).should("be.visible"));
    });
  }

  abrirAbaDaPagina(nome) {
    const id = idDaAbaPagina(nome);
    cy.get(el.abaPagina(id)).click();
    cy.get(`#institution-view-${id}`).should("be.visible");
  }

  validarAbas(nomes, visiveis) {
    nomes.forEach((nome) => cy.get(el.abaPagina(idDaAbaPagina(nome))).should(visiveis ? "be.visible" : "not.be.visible"));
  }

  validarSeguir(rotulo, seguidores) {
    cy.get(el.botaoSeguir).should("contain.text", rotulo);
    cy.get(el.areaSeguir).should("contain.text", seguidores);
  }

  alternarSeguir() {
    // Seguir: POST /follows; deixar de seguir: DELETE /follows/institution/<id>
    cy.intercept({ pathname: /\/api\/web\/follows(\/|$)/, method: /POST|DELETE/ }).as("seguirPagina");
    cy.get(el.botaoSeguir).click();
    cy.wait("@seguirPagina").its("response.statusCode").should("be.oneOf", [200, 201]);
  }

  validarAreaDoDono(visivel) {
    const estado = visivel ? "be.visible" : "not.be.visible";
    cy.get(el.cartaoConfiguracoes).should(estado);
    cy.get(el.caixaPublicar).should(estado);
  }

  validarSemExcluir() {
    cy.get(el.painelModeracao).should("not.be.visible");
  }

  publicar(texto) {
    cy.intercept("POST", "**/api/web/feed").as("publicarComoInstituicao");
    cy.get(el.textoPublicar).type(texto);
    cy.get(el.botaoPublicar).click();
    return cy.wait("@publicarComoInstituicao");
  }

  validarPublicacao(texto, nome) {
    cy.contains(`${el.feedPagina} > *`, texto).should("be.visible").and("contain.text", nome);
  }
}

export default new InstituicoesPage();
