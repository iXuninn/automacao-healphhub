import { Before, After, Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import AppPage from "../pages/AppPage";
import FeedPage from "../pages/FeedPage";
import { criarPublicacao, excluirPublicacao } from "../api/FeedApi";

// Publicações criadas no cenário: apagadas no final, para não acumular lixo no feed da conta
let publicacoesDoCenario = [];

// Texto único (data e hora) para achar a publicação certa no feed
function textoUnico(descricao) {
  const agora = new Date().toLocaleString("pt-BR");
  return `[Automação] ${descricao} - ${agora} #${Date.now()}`;
}

function guardarPublicacao(id) {
  publicacoesDoCenario.push(id);
  cy.wrap(id, { log: false }).as("publicacao");
}

Before({ tags: "@feed" }, () => {
  publicacoesDoCenario = [];
});

After({ tags: "@feed" }, () => {
  publicacoesDoCenario.forEach((id) => excluirPublicacao(id));
});

// ---------- Publicar ----------
When("escrevo uma publicação", () => {
  const texto = textoUnico("Publicação de teste");
  cy.wrap(texto, { log: false }).as("texto");
  FeedPage.escreverPublicacao(texto);
});

When("publico", () => {
  FeedPage.publicar().then(guardarPublicacao);
});

When("clico em publicar sem escrever nada", () => {
  FeedPage.escreverPublicacao("");
  FeedPage.clicarPublicarSemConteudo();
});

Then("a publicação deve aparecer no feed com o texto escrito", () => {
  cy.get("@texto").then((texto) => {
    cy.get("@publicacao").then((id) => FeedPage.validarTextoPublicacao(id, texto));
  });
});

Then("o campo de publicação deve ficar vazio", () => {
  FeedPage.validarCampoPublicacaoVazio();
});

When("anexo uma imagem à publicação", () => {
  FeedPage.anexarImagem("imagem-teste.png");
});

When("removo a imagem anexada", () => {
  FeedPage.removerMidiaAnexada();
});

When("escolho publicar para {string}", (opcao) => {
  FeedPage.escolherVisibilidade(opcao);
});

// Publica guardando também o que foi enviado e o post devolvido pela API
When("publico conferindo o envio", () => {
  FeedPage.publicarERetornarPost().then(({ pedido, post }) => {
    guardarPublicacao(post.id);
    cy.wrap(pedido, { log: false }).as("pedidoPublicacao");
    cy.wrap(post, { log: false }).as("postCriado");
  });
});

Then("a publicação deve aparecer no feed com a imagem", () => {
  cy.get("@publicacao").then((id) => FeedPage.validarImagemNaPublicacao(id));
});

Then("a publicação deve ser enviada sem imagem", () => {
  cy.get("@pedidoPublicacao").then((pedido) => {
    expect(pedido.media || [], "mídias enviadas").to.have.length(0);
    expect(pedido.image || null, "imagem enviada").to.be.null;
  });
});

Then("a publicação deve ser criada com a visibilidade {string}", (valor) => {
  cy.get("@pedidoPublicacao").its("visibility").should("eq", valor);
});

When("colo um texto com mais de 3000 caracteres", () => {
  FeedPage.colarTexto("A".repeat(3100));
});

Then("o campo de publicação deve aceitar no máximo 3000 caracteres", () => {
  FeedPage.validarLimiteDeCaracteres(3000);
});

// ---------- Modo do feed ----------
When("escolho o feed {string}", (modo) => {
  FeedPage.escolherModoFeed(modo);
});

Then("o feed {string} deve estar selecionado", (modo) => {
  FeedPage.validarModoFeed(modo);
});

When("recarrego a página do feed", () => {
  AppPage.lerUsuarioSalvo().then((usuario) => AppPage.acessarAreaLogada(usuario));
});

// ---------- Hashtag ----------
Given("que tenho uma publicação minha com uma hashtag única", () => {
  const tag = `automacao${Date.now()}`;
  const texto = `[Automação] Publicação com hashtag #${tag}`;
  cy.wrap(tag, { log: false }).as("hashtag");
  cy.wrap(texto, { log: false }).as("texto");
  criarPublicacao(texto).then(guardarPublicacao);
  AppPage.acessarAreaLogada();
});

When("clico na hashtag da publicação", () => {
  cy.get("@hashtag").then((tag) => cy.get("@publicacao").then((id) => FeedPage.abrirHashtag(id, tag)));
});

Then("devo ver o feed da hashtag com a publicação", () => {
  cy.get("@hashtag").then((tag) => cy.get("@publicacao").then((id) => FeedPage.validarFeedDaHashtag(tag, id)));
});

When("volto ao feed", () => {
  FeedPage.voltarAoFeed();
});

// ---------- Publicação já existente ----------
Given("que tenho uma publicação minha no feed", () => {
  const texto = textoUnico("Publicação para interagir");
  cy.wrap(texto, { log: false }).as("texto");
  criarPublicacao(texto).then(guardarPublicacao);
  // Recarrega o feed para a publicação criada pela API aparecer
  AppPage.acessarAreaLogada();
  cy.get("@publicacao").then((id) => FeedPage.validarTextoPublicacao(id, texto));
});

// ---------- Editar ----------
When("edito a publicação com um novo texto", () => {
  const novoTexto = textoUnico("Publicação editada");
  cy.wrap(novoTexto, { log: false }).as("novoTexto");
  cy.get("@publicacao").then((id) => FeedPage.editarPublicacao(id, novoTexto));
});

Then("a publicação deve mostrar o novo texto", () => {
  cy.get("@novoTexto").then((novoTexto) => {
    cy.get("@publicacao").then((id) => FeedPage.validarTextoPublicacao(id, novoTexto));
  });
});

When("começo a editar a publicação e cancelo", () => {
  cy.get("@publicacao").then((id) => FeedPage.comecarEdicaoECancelar(id, "Texto que não deve ser salvo"));
});

Then("a publicação deve continuar com o texto original", () => {
  cy.get("@texto").then((texto) => {
    cy.get("@publicacao").then((id) => FeedPage.validarTextoPublicacao(id, texto));
  });
});

// ---------- Desativar comentários ----------
When("desativo os comentários da publicação", () => {
  cy.get("@publicacao").then((id) => FeedPage.alternarComentarios(id));
});

When("reativo os comentários da publicação", () => {
  cy.get("@publicacao").then((id) => FeedPage.alternarComentarios(id));
});

Then("a publicação não deve aceitar comentários", () => {
  cy.get("@publicacao").then((id) => FeedPage.validarComentariosDesativados(id, true));
});

Then("a publicação deve aceitar comentários", () => {
  cy.get("@publicacao").then((id) => FeedPage.validarComentariosDesativados(id, false));
});

// ---------- Compartilhar ----------
When("compartilho a publicação no feed", () => {
  cy.get("@publicacao").then((id) => {
    FeedPage.compartilharNoFeed(id).then((idCompartilhamento) => {
      publicacoesDoCenario.push(idCompartilhamento);
      cy.wrap(idCompartilhamento, { log: false }).as("compartilhamento");
    });
  });
});

Then("o compartilhamento deve aparecer no feed com o conteúdo original", () => {
  cy.get("@texto").then((texto) => {
    cy.get("@compartilhamento").then((id) => FeedPage.validarCompartilhamento(id, texto));
  });
});

// ---------- Excluir ----------
When("escolho excluir a publicação", () => {
  cy.get("@publicacao").then((id) => FeedPage.escolherExcluir(id));
});

Then("a publicação não deve mais aparecer no feed", () => {
  cy.get("@publicacao").then((id) => FeedPage.validarPublicacaoRemovida(id));
});

// ---------- Curtir ----------
When("curto a publicação", () => {
  cy.get("@publicacao").then((id) => FeedPage.clicarCurtir(id));
});

When("removo a curtida da publicação", () => {
  cy.get("@publicacao").then((id) => FeedPage.clicarCurtir(id));
});

Then("a publicação deve ficar curtida", () => {
  cy.get("@publicacao").then((id) => FeedPage.validarCurtida(id, true));
});

Then("a publicação não deve ficar curtida", () => {
  cy.get("@publicacao").then((id) => FeedPage.validarCurtida(id, false));
});

When("reajo à publicação com {string}", (reacao) => {
  cy.get("@publicacao").then((id) => FeedPage.reagir(id, reacao));
});

Then("a publicação deve mostrar a reação {string} com {string}", (reacao, emoji) => {
  cy.get("@publicacao").then((id) => FeedPage.validarReacao(id, reacao, emoji));
});

// ---------- Comentários ----------
When("respondo ao comentário", () => {
  const resposta = textoUnico("Resposta de teste");
  cy.wrap(resposta, { log: false }).as("resposta");
  cy.get("@comentario").then((comentario) => {
    cy.get("@publicacao").then((id) => FeedPage.responderComentario(id, comentario, resposta));
  });
});

Then("a resposta deve aparecer abaixo do comentário", () => {
  cy.get("@resposta").then((resposta) => {
    cy.get("@publicacao").then((id) => FeedPage.validarResposta(id, resposta));
  });
});

When("tento enviar um comentário vazio", () => {
  cy.get("@publicacao").then((id) => {
    FeedPage.abrirComentarios(id);
    FeedPage.enviarComentarioVazio(id);
  });
});

Then("nenhum comentário deve ser enviado", () => {
  cy.get("@publicacao").then((id) => FeedPage.validarComentarioNaoEnviado(id));
});

When("comento a publicação", () => {
  const comentario = textoUnico("Comentário de teste");
  cy.wrap(comentario, { log: false }).as("comentario");
  cy.get("@publicacao").then((id) => {
    FeedPage.abrirComentarios(id);
    FeedPage.comentar(id, comentario);
  });
});

Then("o comentário deve aparecer na publicação", () => {
  cy.get("@comentario").then((comentario) => {
    cy.get("@publicacao").then((id) => FeedPage.validarComentario(id, comentario));
  });
});

Then("o contador de comentários deve mostrar {int}", (quantidade) => {
  cy.get("@publicacao").then((id) => FeedPage.validarContadorComentarios(id, quantidade));
});

When("escolho excluir o comentário", () => {
  cy.get("@comentario").then((comentario) => {
    cy.get("@publicacao").then((id) => FeedPage.excluirComentario(id, comentario));
  });
});

Then("o comentário não deve mais aparecer", () => {
  cy.get("@comentario").then((comentario) => {
    cy.get("@publicacao").then((id) => FeedPage.validarComentarioRemovido(id, comentario));
  });
});
