#!/usr/bin/env node
/**
 * Esteira (CI): resumo da execução para a página do GitHub Actions (GITHUB_STEP_SUMMARY).
 * Conta os cenários por situação a partir de allure-results e lista os que falharam.
 * Fora do GitHub, só imprime no terminal.
 */
const fs = require("fs");
const path = require("path");

const pasta = path.join(__dirname, "..", "..", "allure-results");
const resultados = fs.existsSync(pasta)
  ? fs
      .readdirSync(pasta)
      .filter((nome) => nome.endsWith("-result.json"))
      .map((nome) => JSON.parse(fs.readFileSync(path.join(pasta, nome), "utf8")))
  : [];

// "Pulados" junta os cenários @skip (bugs conhecidos, ver o mapa) e, na suíte de regressão, os
// cenários sem @regressao dos arquivos que têm algum: o Allure não diferencia os dois casos
const NOMES = {
  passed: "✅ Passaram",
  failed: "❌ Falharam",
  broken: "💥 Quebraram",
  skipped: process.env.SUITE === "regressao" ? "⏭️ Pulados (bugs conhecidos e cenários fora da regressão)" : "⏭️ Pulados (bugs conhecidos)",
};
const contagem = {};
for (const { status } of resultados) contagem[status] = (contagem[status] || 0) + 1;

const linhas = [`### Testes E2E do HealphHub (${process.env.SUITE || "suíte"})`, "", "| Situação | Cenários |", "|---|---|"];
for (const [status, total] of Object.entries(contagem)) linhas.push(`| ${NOMES[status] || status} | ${total} |`);
linhas.push(`| **Total** | **${resultados.length}** |`);

const falhas = resultados.filter(({ status }) => status === "failed" || status === "broken");
if (falhas.length) {
  linhas.push("", "**Cenários com falha:**", "");
  for (const { name, fullName } of falhas) linhas.push(`- ${name}${fullName ? ` · \`${fullName.split("#")[0]}\`` : ""}`);
}
if (!resultados.length) linhas.push("", "Nenhum resultado em allure-results: o Cypress não chegou a rodar.");
linhas.push("", "O relatório Allure, os vídeos e os prints estão nos artefatos desta execução.");

const texto = `${linhas.join("\n")}\n`;
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, texto);
console.log(texto);
