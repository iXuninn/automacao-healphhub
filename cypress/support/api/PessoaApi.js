// Outra pessoa do cenário (conta descartável) que age pelo Node, sem trocar a sessão do navegador.
// Ver cypress/plugins/pessoas.js. Cada pessoa tem uma "chave" (ex.: "amiga") usada nos passos.
import { contaComNomeUnico, corpoCadastro } from "./ContaApi";

const SEM_LOG = { log: false };

// Chaves das pessoas usadas nos passos (aliases @pessoa e @segundaPessoa)
export const PESSOA = "colega";
export const SEGUNDA_PESSOA = "colega2";

function letras(quantidade) {
  return Array.from({ length: quantidade }, () => String.fromCharCode(97 + Math.floor(Math.random() * 26))).join("");
}

// Chamada de API feita pela pessoa; falha se o status não for o esperado (2xx por padrão)
export function pessoaFaz(chave, metodo, caminho, corpo, { aceitar } = {}) {
  return cy.task("pessoaRequisicao", { chave, metodo, caminho, corpo }, SEM_LOG).then((resposta) => {
    const ok = aceitar ? aceitar.includes(resposta.status) : resposta.status >= 200 && resposta.status < 300;
    if (!ok) {
      throw new Error(`${chave}: ${metodo} ${caminho} respondeu ${resposta.status} ${JSON.stringify(resposta.body)}`);
    }
    return resposta.body;
  });
}

// Cria a pessoa com bio e URL personalizada (/in/usuario). Devolve { id, nome, email, usuario, bio }
export function criarPessoa(chave) {
  const conta = contaComNomeUnico();
  const usuario = `pessoa-${letras(10)}`;
  const bio = `Bio da pessoa de teste ${letras(6)}.`;
  return cy.task("pessoaCriar", { chave, corpo: corpoCadastro(conta) }, SEM_LOG).then((dados) =>
    pessoaFaz(chave, "PUT", "/api/web/users/me", { name: dados.nome, email: dados.email, username: usuario, bio }).then(
      () => ({ ...dados, usuario, bio })
    )
  );
}

export function idDaContaDeTeste() {
  return cy.window(SEM_LOG).then((win) => JSON.parse(win.localStorage.getItem("healphhub_user")).id);
}

// ---------- Ações da outra pessoa ----------
export function pessoaPedeAmizade(chave, idDestino) {
  return pessoaFaz(chave, "POST", "/api/web/friends/request", { userId: idDestino });
}

export function pessoaAceitaAmizade(chave, idRemetente) {
  return pessoaFaz(chave, "POST", "/api/web/friends/accept", { userId: idRemetente });
}

export function pessoaMudaVisibilidade(chave, pessoa, visibilidade) {
  return pessoaFaz(chave, "PUT", "/api/web/users/me", {
    name: pessoa.nome,
    email: pessoa.email,
    profileVisibility: visibilidade,
  });
}

export function pessoaPublica(chave, texto) {
  return pessoaFaz(chave, "POST", "/api/web/feed", { content: texto }).then((body) => body.post.id);
}

// Duas pessoas do cenário viram amigas entre si (sem passar pela conta de teste)
export function pessoasFicamAmigas(chaveA, idA, chaveB, idB) {
  pessoaFaz(chaveA, "POST", "/api/web/friends/request", { userId: idB });
  return pessoaAceitaAmizade(chaveB, idA);
}

// ---------- Chat ----------
// Abre (ou reaproveita) a conversa 1:1 com alguém e devolve o id da conversa
export function pessoaAbreConversa(chave, idOutro) {
  return pessoaFaz(chave, "POST", "/api/web/chat/conversations", { otherUserId: idOutro }).then((body) => body.conversationId);
}

export function pessoaEnviaMensagem(chave, idConversa, texto) {
  return pessoaFaz(chave, "POST", `/api/web/chat/conversations/${idConversa}/messages`, { content: texto }).then(
    (body) => body.message
  );
}

export function pessoaLeMensagens(chave, idConversa) {
  return pessoaFaz(chave, "GET", `/api/web/chat/conversations/${idConversa}/messages`).then((body) => body.messages);
}

export function pessoaCriaGrupo(chave, nome, idsMembros) {
  return pessoaFaz(chave, "POST", "/api/web/chat/conversations/group", { name: nome, memberIds: idsMembros }).then(
    (body) => body.conversationId
  );
}

// O link do convite usa o endereço público do site: o token é a última parte (/grupo/<token>)
export function pessoaPegaConviteDoGrupo(chave, idGrupo) {
  return pessoaFaz(chave, "GET", `/api/web/chat/conversations/${idGrupo}/invite`).then((body) => body.token);
}

// ---------- Comunidades ----------
export function pessoaCriaComunidade(chave, nome) {
  return pessoaFaz(chave, "POST", "/api/web/communities", {
    name: nome,
    description: "Comunidade criada pelos testes automatizados.",
    segment: "Medicina",
    visibility: "Pública",
  }).then((body) => body.community);
}

export function pessoaEntraNaComunidade(chave, idComunidade) {
  return pessoaFaz(chave, "POST", `/api/web/communities/${idComunidade}/join`);
}

export function pessoaPublicaNaComunidade(chave, idComunidade, texto) {
  return pessoaFaz(chave, "POST", "/api/web/feed", { content: texto, communityId: idComunidade }).then((body) => body.post);
}

// ---------- Eventos ----------
// Os eventos da pessoa somem junto quando ela apaga a conta
export function pessoaCriaEvento(chave, dados) {
  return pessoaFaz(chave, "POST", "/api/web/events", dados).then((body) => body.event);
}

// ---------- Limpeza ----------
export function excluirPessoa(chave) {
  return cy.task("pessoaExcluir", chave, SEM_LOG);
}

// (com a sessão da conta de teste, no navegador)
const ORIGEM = () => ({ Origin: Cypress.config("baseUrl") });

export function desfazerRelacao(idPessoa) {
  cy.request({ method: "DELETE", url: `/api/web/friends/${idPessoa}`, headers: ORIGEM(), failOnStatusCode: false, log: false });
  cy.request({
    method: "DELETE",
    url: `/api/web/friends/${idPessoa}/block`,
    headers: ORIGEM(),
    failOnStatusCode: false,
    log: false,
  });
}
