#!/usr/bin/env node
/**
 * Esteira (CI): cria a conta de teste num HealphHub que acabou de subir com o banco vazio e grava
 * o cypress.env.json com o e-mail e a senha dela. A conta é nova a cada execução: e-mail e senha
 * são sorteados aqui e só existem dentro da execução (nada vai para os Secrets nem para o log).
 *
 * Uso: node scripts/ci/criar-conta-de-teste.js
 *   BASE_URL           site testado (padrão http://localhost:4000) — só aceita endereço local
 *   CYPRESS_ENV_ARQUIVO onde gravar (padrão ./cypress.env.json; não sobrescreve um arquivo existente)
 */
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const baseUrl = process.env.BASE_URL || "http://localhost:4000";
const arquivo = path.resolve(process.env.CYPRESS_ENV_ARQUIVO || path.join(__dirname, "..", "..", "cypress.env.json"));

function falhar(mensagem) {
  console.error(`\n${mensagem}`);
  process.exit(1);
}

if (!["localhost", "127.0.0.1", "[::1]"].includes(new URL(baseUrl).hostname)) {
  falhar("Este script só cria conta num HealphHub local (o da esteira).");
}
if (fs.existsSync(arquivo)) {
  falhar(`${arquivo} já existe: não sobrescrevo a conta de teste de ninguém.`);
}

function digitos(quantidade) {
  return Array.from({ length: quantidade }, () => crypto.randomInt(10)).join("");
}

// Mesmo cálculo de cypress/support/utils/dados.js (o backend valida o dígito verificador)
function gerarCpfValido() {
  const n = Array.from({ length: 9 }, () => crypto.randomInt(10));
  if (n.every((d) => d === n[0])) n[8] = (n[8] + 1) % 10;
  const dv = (base) => {
    const resto = (base.reduce((acc, d, i) => acc + d * (base.length + 1 - i), 0) * 10) % 11;
    return resto === 10 ? 0 : resto;
  };
  const d1 = dv(n);
  return [...n, d1, dv([...n, d1])].join("");
}

async function principal() {
  // Não segue o padrão automacao.*@exemplo.com: esse é o das pessoas descartáveis dos cenários
  const email = `conta.ci.${Date.now()}${digitos(3)}@exemplo.com`;
  const senha = `Ci@${crypto.randomBytes(12).toString("hex")}A1`;
  const celular = digitos(8);
  const corpo = {
    name: "Conta Teste Esteira",
    email,
    password: senha,
    phone: `+55 (11) 9${celular.slice(0, 4)}-${celular.slice(4)}`,
    birthDate: `${new Date().getFullYear() - 30}-01-15`,
    city: "São Paulo",
    cpf: gerarCpfValido(),
    termsAccepted: "true",
  };

  const resposta = await fetch(`${baseUrl}/api/web/auth/signup`, {
    method: "POST",
    // O backend bloqueia POST sem Origin (proteção CSRF)
    headers: { "Content-Type": "application/json", Origin: baseUrl },
    body: JSON.stringify(corpo),
  });
  if (!resposta.ok) {
    const corpoErro = await resposta.text();
    falhar(`Cadastro da conta de teste falhou: ${resposta.status} ${corpoErro.slice(0, 300)}`);
  }
  const { user } = await resposta.json().catch(() => ({}));

  fs.writeFileSync(arquivo, JSON.stringify({ USUARIO_EMAIL: email, USUARIO_SENHA: senha }, null, 2));
  console.log(`Conta de teste criada${user?.id ? ` (id ${user.id})` : ""}; credenciais gravadas em ${path.basename(arquivo)}.`);
}

principal().catch((erro) => falhar(`Não foi possível criar a conta de teste: ${erro.message}`));
