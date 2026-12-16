import { Before, After, Given } from "@badeball/cypress-cucumber-preprocessor";
import {
  PESSOA,
  SEGUNDA_PESSOA,
  criarPessoa,
  idDaContaDeTeste,
  pessoaPedeAmizade,
  pessoasFicamAmigas,
  desfazerRelacao,
  excluirPessoa,
} from "../api/PessoaApi";

// Outras pessoas dos cenários de relacionamento, chat e comunidades: contas descartáveis criadas
// pela API (agem pelo Node, ver cypress/plugins/pessoas.js). No fim do cenário, desfaço amizade/
// bloqueio com elas e cada uma apaga a própria conta, e some junto o que ela criou (publicações,
// conversas 1:1, pedidos de amizade). Nunca atinge contas reais.
const TAGS = "@relacionamentos or @chat or @comunidades or @eventos";
let pessoasDoCenario = [];

Before({ tags: TAGS }, () => {
  pessoasDoCenario = [];
});

After({ tags: TAGS }, () => {
  pessoasDoCenario.forEach(({ chave, id }) => {
    desfazerRelacao(id);
    excluirPessoa(chave);
  });
});

function novaPessoa(chave, alias) {
  return criarPessoa(chave).then((pessoa) => {
    pessoasDoCenario.push({ chave, id: pessoa.id });
    cy.wrap(pessoa, { log: false }).as(alias);
  });
}

// Eu aceito pela API o pedido que a pessoa me mandou
function ficarAmigoDe(chave, alias) {
  idDaContaDeTeste().then((meuId) => {
    pessoaPedeAmizade(chave, meuId);
    cy.get(`@${alias}`).then(({ id }) => {
      cy.request({
        method: "POST",
        url: "/api/web/friends/accept",
        body: { userId: id },
        headers: { Origin: Cypress.config("baseUrl") },
        log: false,
      });
    });
  });
}

Given("que existe outra pessoa no HealphHub", () => {
  novaPessoa(PESSOA, "pessoa");
});

Given("que já sou amigo dessa pessoa", () => {
  ficarAmigoDe(PESSOA, "pessoa");
});

Given("que tenho um amigo no HealphHub", () => {
  novaPessoa(PESSOA, "pessoa");
  ficarAmigoDe(PESSOA, "pessoa");
});

Given("que tenho um segundo amigo no HealphHub", () => {
  novaPessoa(SEGUNDA_PESSOA, "segundaPessoa");
  ficarAmigoDe(SEGUNDA_PESSOA, "segundaPessoa");
});

// Duas pessoas amigas entre si, sem amizade comigo
Given("que existem duas pessoas amigas entre si no HealphHub", () => {
  novaPessoa(PESSOA, "pessoa");
  novaPessoa(SEGUNDA_PESSOA, "segundaPessoa");
  cy.get("@pessoa").then((a) => cy.get("@segundaPessoa").then((b) => pessoasFicamAmigas(PESSOA, a.id, SEGUNDA_PESSOA, b.id)));
});
