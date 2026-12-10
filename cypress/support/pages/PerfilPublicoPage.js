import { PerfilPublicoElements as el } from "../elements/PerfilPublicoElements";

const ABAS = {
  Sobre: "sobre",
  Amigos: "amigos",
  Fotos: "fotos",
  Eventos: "eventos",
  "Livros/Artigos": "livros",
};

// Situação da amizade (como aparece na feature) -> botão que deve aparecer
const BOTOES_AMIZADE = {
  "Adicionar amigo": el.botaoAdicionarAmigo,
  "Convite enviado · Cancelar": el.botaoCancelarPedido,
  "Aceitar convite": el.botaoAceitarPedido,
  Amigos: el.botaoAmigos,
};

class PerfilPublicoPage {
  // Abre pelo endereço /in/usuario (com a sessão já no navegador, o app abre o perfil dentro dele)
  abrir(usuario) {
    cy.intercept("GET", "**/api/web/friends/status?*").as("statusAmizade");
    cy.visit(`/in/${usuario}`);
    cy.get(el.tela).should("be.visible");
    cy.wait("@statusAmizade");
  }

  validarPessoa(nome, bio) {
    cy.get(el.nome).should("have.text", nome);
    cy.get(el.bio).should("have.text", bio);
    cy.get(el.avisoRestrito).should("not.exist");
  }

  abrirAba(nome) {
    cy.get(el.aba(ABAS[nome])).click();
  }

  validarAbaAberta(nome) {
    const id = ABAS[nome];
    cy.get(el.conteudoAba(id)).should("be.visible");
    cy.get(el.aba(id)).should("have.class", "text-white");
    Object.values(ABAS)
      .filter((outra) => outra !== id)
      .forEach((outra) => cy.get(el.conteudoAba(outra)).should("not.be.visible"));
  }

  validarAmigoNaLista(nome) {
    cy.get(el.listaAmigos).should("contain", nome);
  }

  // ---------- Amizade ----------
  validarBotaoAmizade(situacao, area = el.areaAmizade) {
    const botao = BOTOES_AMIZADE[situacao];
    if (!botao) throw new Error(`Situação desconhecida: "${situacao}". Opções: ${Object.keys(BOTOES_AMIZADE).join(", ")}`);
    cy.get(`${area} ${botao}`).should("be.visible").and("contain", situacao === "Amigos" ? "Amigos" : situacao);
  }

  clicarAmizade(botao, { metodo, alias }) {
    cy.intercept(metodo, alias.url).as(alias.nome);
    cy.get(`${el.areaAmizade} ${botao}`).click();
  }

  adicionarAmigo() {
    this.clicarAmizade(el.botaoAdicionarAmigo, { metodo: "POST", alias: { url: "**/api/web/friends/request", nome: "pedirAmizade" } });
    cy.wait("@pedirAmizade").its("response.statusCode").should("be.oneOf", [200, 201]);
  }

  cancelarPedido() {
    this.clicarAmizade(el.botaoCancelarPedido, { metodo: "DELETE", alias: { url: "**/api/web/friends/*", nome: "removerAmizade" } });
    cy.wait("@removerAmizade").its("response.statusCode").should("eq", 200);
  }

  recusarPedido() {
    this.clicarAmizade(el.botaoRecusarPedido, { metodo: "DELETE", alias: { url: "**/api/web/friends/*", nome: "removerAmizade" } });
    cy.wait("@removerAmizade").its("response.statusCode").should("eq", 200);
  }

  aceitarPedido() {
    this.clicarAmizade(el.botaoAceitarPedido, { metodo: "POST", alias: { url: "**/api/web/friends/accept", nome: "aceitarAmizade" } });
    cy.wait("@aceitarAmizade").its("response.statusCode").should("eq", 200);
  }

  // Desfazer amizade pede confirmação
  clicarEmAmigos() {
    cy.intercept("DELETE", "**/api/web/friends/*").as("removerAmizade");
    cy.get(`${el.areaAmizade} ${el.botaoAmigos}`).click();
  }

  esperarAmizadeDesfeita() {
    cy.wait("@removerAmizade").its("response.statusCode").should("eq", 200);
  }

  // ---------- Perfil restrito ----------
  // Restrito: o servidor não manda os dados (a bio real não aparece; fica o texto "sem biografia")
  validarPerfilRestrito(mensagem, nome, bio) {
    cy.get(el.nome).should("have.text", nome);
    cy.get(el.avisoRestrito).should("be.visible").and("have.text", mensagem);
    cy.get(el.bio).should("not.contain", bio).and("have.text", "Nenhuma biografia adicionada ainda.");
  }

  // ---------- Denunciar / bloquear ----------
  abrirMenuModeracao() {
    cy.get(el.botaoMenuModeracao).click();
  }

  abrirDenuncia() {
    this.abrirMenuModeracao();
    cy.get(el.opcaoDenunciar).should("be.visible").click();
    cy.get(el.modalDenuncia).should("be.visible");
    cy.get(el.tituloDenuncia).should("have.text", "Denunciar perfil");
  }

  preencherDenuncia(motivo, detalhes) {
    cy.get(el.motivoDenuncia).select(motivo);
    cy.get(el.detalhesDenuncia).type(detalhes, { delay: 0 });
  }

  enviarDenuncia() {
    cy.intercept("POST", "**/api/web/moderation/reports").as("enviarDenuncia");
    cy.get(el.botaoEnviarDenuncia).click();
    return cy.wait("@enviarDenuncia").then(({ request, response }) => {
      expect(response.statusCode).to.be.oneOf([200, 201]);
      return { pedido: request.body, resposta: response.body };
    });
  }

  validarDenunciaFechada() {
    cy.get(el.modalDenuncia).should("not.be.visible");
  }

  bloquear() {
    cy.intercept("POST", "**/api/web/friends/*/block").as("bloquear");
    this.abrirMenuModeracao();
    cy.get(el.opcaoBloquear).should("be.visible").click();
  }

  esperarBloqueio() {
    cy.wait("@bloquear").its("response.statusCode").should("be.oneOf", [200, 201]);
  }

  // ---------- Cartão ao passar o mouse ----------
  passarMouseNoNome(idPessoa, idPublicacao) {
    // O cartão abre ~450 ms depois do mouseover (o Cypress espera pela asserção seguinte)
    cy.get(`article[data-post-id="${idPublicacao}"] span${el.gatilhoCartao(idPessoa)}`).trigger("mouseover");
  }

  validarCartao(nome) {
    cy.get(el.cartao).should("be.visible").and("contain", nome);
    cy.get(`${el.areaAmizadeCartao} ${el.botaoAdicionarAmigo}`).should("be.visible");
    cy.get(`${el.cartao} ${el.botaoMensagemCartao}`).should("be.visible");
  }

  clicarNoNomeDoCartao(nome) {
    cy.contains(`${el.cartao} h4`, nome).click();
  }
}

export default new PerfilPublicoPage();
