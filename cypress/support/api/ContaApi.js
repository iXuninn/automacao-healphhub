import { gerarConta } from "../utils/dados";

// POST com o cookie de sessão precisa do cabeçalho Origin: o backend bloqueia (403) como CSRF
// quando ele falta. O navegador manda sozinho; o cy.request não.
function postar(url, body) {
  return cy.request({
    method: "POST",
    url,
    body,
    headers: { Origin: Cypress.config("baseUrl") },
  });
}

// Corpo do cadastro pela API (também usado pelas "outras pessoas" do Node, ver plugins/pessoas.js)
export function corpoCadastro(conta) {
  const [, ddd, numero] = conta.telefone.match(/^(\d{2})(\d+)$/);
  return {
    name: conta.nome,
    email: conta.email,
    password: conta.senha,
    phone: `+55 (${ddd}) ${numero.slice(0, 5)}-${numero.slice(5)}`,
    birthDate: `${new Date().getFullYear() - 30}-01-15`,
    city: conta.cidade,
    cpf: conta.cpf,
    termsAccepted: "true",
  };
}

function cadastrar(conta) {
  return postar("/api/web/auth/signup", corpoCadastro(conta));
}

// Letras aleatórias (nome de pessoa não deve ter números): deixa o nome único para a busca
function letrasAleatorias(quantidade) {
  return Array.from({ length: quantidade }, () => String.fromCharCode(97 + Math.floor(Math.random() * 26))).join("");
}

// Conta com sobrenome único (para ser achada pelo nome na busca e nas notificações)
export function contaComNomeUnico() {
  const conta = gerarConta();
  const sobrenome = letrasAleatorias(8);
  conta.nome = `Pessoa ${sobrenome.charAt(0).toUpperCase()}${sobrenome.slice(1)} Automação`;
  return conta;
}

// Cria uma segunda pessoa (só o cadastro). Deixa o navegador deslogado no final.
export function criarPessoaViaApi() {
  const conta = contaComNomeUnico();
  cadastrar(conta);
  cy.clearCookies();
  return cy.wrap({ nome: conta.nome, email: conta.email });
}

// Cria "quantidade" pessoas com o mesmo marcador no nome (para testar "carregar mais" na busca).
// Deixa o navegador deslogado no final.
export function criarPessoasComMarcador(quantidade, marcador) {
  const nomes = [];
  for (let i = 0; i < quantidade; i++) {
    const conta = gerarConta();
    conta.nome = `Pessoa ${marcador} ${letrasAleatorias(6)} Automação`;
    nomes.push(conta.nome);
    cadastrar(conta);
    cy.clearCookies();
  }
  return cy.wrap(nomes);
}

// Cria uma conta descartável e deixa o navegador logado nela (cookies do cadastro).
// Devolve o email e o usuário no formato que o site guarda no localStorage.
export function entrarComContaNovaViaApi() {
  const conta = gerarConta();
  return cadastrar(conta).then(({ body }) => cy.wrap({ email: conta.email, usuario: body.user }));
}

// Cria uma pessoa com URL personalizada (/in/usuario), bio e uma comunidade pública, para
// testar as páginas que qualquer visitante (deslogado) pode abrir. Deixa o navegador deslogado.
export function criarPessoaComPaginasPublicas() {
  const conta = contaComNomeUnico();
  const usuario = `automacao-${letrasAleatorias(10)}`;
  const bio = `Bio pública de teste ${letrasAleatorias(6)}.`;
  const comunidade = {
    nome: `Comunidade ${letrasAleatorias(8)} Automação`,
    descricao: "Comunidade criada pelos testes automatizados.",
  };
  return cadastrar(conta).then(() => {
    cy.request({
      method: "PUT",
      url: "/api/web/users/me",
      body: { name: conta.nome, email: conta.email, username: usuario, bio },
      headers: { Origin: Cypress.config("baseUrl") },
    });
    postar("/api/web/communities", {
      name: comunidade.nome,
      description: comunidade.descricao,
      segment: "Medicina",
      visibility: "Pública",
    }).then(({ body }) => {
      comunidade.slug = body.community.slug;
    });
    cy.clearCookies();
    return cy.wrap({ nome: conta.nome, usuario, bio, comunidade });
  });
}

// Cria uma pessoa nova e, com a sessão dela, envia um pedido de amizade para "idDestino".
// Deixa o navegador deslogado no final (use dentro de comoOutraPessoa, em sessao.js).
export function pessoaNovaPedeAmizade(idDestino) {
  const conta = contaComNomeUnico();
  return cadastrar(conta).then(({ body }) => {
    postar("/api/web/friends/request", { userId: idDestino });
    cy.clearCookies();
    return cy.wrap({ id: body.user.id, nome: conta.nome, email: conta.email });
  });
}

// Desfaz o pedido de amizade/amizade com a pessoa (com a sessão da conta de teste)
export function desfazerAmizade(idPessoa) {
  return cy.request({
    method: "DELETE",
    url: `/api/web/friends/${idPessoa}`,
    headers: { Origin: Cypress.config("baseUrl") },
    failOnStatusCode: false,
    log: false,
  });
}

// Cria uma conta completa direto pela API (cadastro + 2FA ativado), sem passar pela tela.
// Usado quando um cenário precisa de uma conta pronta e não deve depender de outro cenário.
// Deixa o navegador deslogado no final.
export function criarContaViaApi() {
  const conta = gerarConta();
  cadastrar(conta);

  // A resposta do cadastro já deixou o cookie de sessão: com ele, configura e confirma o 2FA
  postar("/api/web/auth/2fa/totp/setup").then(({ body }) => {
    conta.segredo2FA = body.secret;
    cy.task("gerarCodigo2FA", body.secret).then((codigo) => {
      postar("/api/web/auth/2fa/totp/verify", { code: codigo });
    });
  });

  cy.clearCookies();
  return cy.wrap(conta);
}
