// Atalhos pela API do feed, usando o cookie da sessão logada (cy.session).
// POST/PUT/DELETE precisam do cabeçalho Origin: sem ele o backend bloqueia (403) como CSRF.
function requisitar(method, url, body) {
  return cy.request({
    method,
    url,
    body,
    headers: { Origin: Cypress.config("baseUrl") },
    failOnStatusCode: method !== "DELETE", // na limpeza, o post pode já ter sido excluído pelo teste
  });
}

export function criarPublicacao(texto) {
  return requisitar("POST", "/api/web/feed", { content: texto }).its("body.post.id");
}

// Publicação com imagem já hospedada no próprio site (sem upload: o armazenamento local não existe)
export function criarPublicacaoComImagem(texto, urlImagem) {
  return requisitar("POST", "/api/web/feed", {
    content: texto,
    media: [{ url: urlImagem, mediaType: "image" }],
  }).its("body.post.id");
}

export function excluirPublicacao(id) {
  return requisitar("DELETE", `/api/web/feed/${id}`);
}
