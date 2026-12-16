import ComumPage from "./pages/ComumPage";
import LoginPage from "./pages/LoginPage";
import AppPage from "./pages/AppPage";

// Login reaproveitável: a tela de login roda UMA vez por execução. Os cookies de sessão e o
// usuário que o front guarda no localStorage ficam no processo do Cypress (tasks salvarSessao /
// obterSessao, em cypress.config.js) e são devolvidos ao navegador no começo de cada cenário,
// inclusive de outros arquivos .feature. Isso evita o limite do backend (10 logins a cada 15 min).
//
// Por que não cy.session: com a página logada aberta, o plugin do Allure (allure-cypress 3.14)
// trava o executor ao registrar o localStorage restaurado pelo cy.session (mesmo problema da
// issue allure-framework/allure-js#1222). Fazendo a restauração "à mão", o relatório continua igual.
//
// Credenciais: cypress.env.json (fora do Git). Modelo em cypress.env.example.json.

const SEM_LOG = { log: false };

// Lê a sessão atual do navegador e guarda para os próximos cenários
export function guardarSessaoAtual(email) {
  return cy.getCookies(SEM_LOG).then((cookies) =>
    AppPage.lerUsuarioSalvo().then((usuario) => {
      const sessao = { email, cookies, usuario };
      return cy.task("salvarSessao", sessao, SEM_LOG).then(() => sessao);
    })
  );
}

// Executa "acao" com o navegador deslogado (ex.: cadastrar outra pessoa pela API, que troca os
// cookies) e depois devolve a sessão da conta de teste e reabre a área logada.
export function comoOutraPessoa(acao) {
  return cy.getCookies(SEM_LOG).then((meusCookies) =>
    AppPage.lerUsuarioSalvo().then((usuario) => {
      cy.clearCookies(SEM_LOG);
      acao();
      cy.clearCookies(SEM_LOG);
      meusCookies.forEach(({ name, value, path, domain, httpOnly, secure, expiry, sameSite }) => {
        cy.setCookie(name, value, { path, domain, httpOnly, secure, expiry, sameSite, log: false });
      });
      AppPage.acessarAreaLogada(usuario);
    })
  );
}

export function esquecerSessao() {
  return cy.task("salvarSessao", null, SEM_LOG);
}

function fazerLogin(email, senha) {
  ComumPage.acessar("accepted");
  LoginPage.preencherEmail(email);
  LoginPage.preencherSenha(senha);
  LoginPage.clicarEntrar();
  AppPage.validarUsuarioLogado(email);
  // O checklist de boas-vindas aparece por cima da tela até ser fechado uma vez
  AppPage.marcarBoasVindasComoVistas();
  return guardarSessaoAtual(email);
}

// Devolve os cookies ao navegador e renova o acesso no servidor. O acesso vale só 15 min: só
// conferir se ele ainda vale deixava passar um acesso a segundos de vencer, que vencia no meio do
// cenário (401). Renovando, todo cenário começa com 15 min inteiros. A renovação troca os cookies,
// então os novos são guardados para os próximos cenários.
function restaurarSessao(sessao) {
  sessao.cookies.forEach(({ name, value, path, domain, httpOnly, secure, expiry, sameSite }) => {
    cy.setCookie(name, value, { path, domain, httpOnly, secure, expiry, sameSite, log: false });
  });
  return cy
    .request({
      method: "POST",
      url: "/api/web/auth/refresh",
      // O servidor só aceita POST com sessão vindo da própria origem do site
      headers: { Origin: new URL(Cypress.config("baseUrl")).origin },
      failOnStatusCode: false,
      log: false,
    })
    .then(({ status }) => {
      if (status === 429) {
        throw new Error(
          "Backend respondeu 429 (limite de requisições). Suba o servidor local com API_RATE_LIMIT_MAX=5000 e AUTH_RATE_LIMIT_MAX=100 (ver backend/.env.example)."
        );
      }
      if (status !== 200) return false;
      return cy
        .getCookies(SEM_LOG)
        .then((cookies) => cy.task("salvarSessao", { ...sessao, cookies }, SEM_LOG))
        .then(() => true);
    });
}

export function entrarComUsuarioDeTeste() {
  return cy
    .env(["USUARIO_EMAIL", "USUARIO_SENHA"], SEM_LOG)
    .then(({ USUARIO_EMAIL: email, USUARIO_SENHA: senha }) => {
      if (!email || !senha) {
        throw new Error(
          "Defina USUARIO_EMAIL e USUARIO_SENHA no cypress.env.json (modelo em cypress.env.example.json)."
        );
      }

      return cy.task("obterSessao", null, SEM_LOG).then((sessao) => {
        if (!sessao || sessao.email !== email) return fazerLogin(email, senha);

        return restaurarSessao(sessao).then((valida) => {
          if (valida) {
            cy.log("Sessão reaproveitada (sem novo login)");
            return cy.wrap(sessao, SEM_LOG);
          }
          // Sessão expirou ou foi encerrada: entra de novo
          cy.clearCookies(SEM_LOG);
          return fazerLogin(email, senha);
        });
      });
    });
}
