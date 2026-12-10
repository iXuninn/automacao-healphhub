/**
 * Arquiva o relatório atual (allure-report/) em historico/<data-hora>/ e
 * atualiza historico/execucoes.json + historico/index.html.
 * Mantém as últimas HISTORICO_MAX execuções (padrão: 10).
 */
const fs = require("fs");
const path = require("path");

const raiz = path.resolve(__dirname, "..");
const pastaHistorico = path.join(raiz, "historico");
const arquivoExecucoes = path.join(pastaHistorico, "execucoes.json");
const MAX = Number(process.env.HISTORICO_MAX || 10);

const doisDigitos = (n) => String(n).padStart(2, "0");
const carimbo = (d) =>
  `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}_` +
  `${doisDigitos(d.getHours())}-${doisDigitos(d.getMinutes())}-${doisDigitos(d.getSeconds())}`;

function lerJson(arquivo, padrao) {
  try {
    return JSON.parse(fs.readFileSync(arquivo, "utf8"));
  } catch {
    return padrao;
  }
}

function tamanhoPasta(pasta) {
  let total = 0;
  for (const item of fs.readdirSync(pasta, { withFileTypes: true })) {
    const p = path.join(pasta, item.name);
    total += item.isDirectory() ? tamanhoPasta(p) : fs.statSync(p).size;
  }
  return total;
}

function arquivar({ inicio = new Date(), argumentos = [] } = {}) {
  const origem = path.join(raiz, "allure-report");
  if (!fs.existsSync(origem)) {
    console.error("allure-report/ não encontrado — nada para arquivar.");
    return;
  }

  const resumo = lerJson(path.join(origem, "awesome", "summary.json"), {});
  const stats = resumo.stats || {};
  const id = carimbo(inicio);
  const destino = path.join(pastaHistorico, id);

  fs.mkdirSync(pastaHistorico, { recursive: true });
  fs.cpSync(origem, destino, { recursive: true });

  const execucao = {
    id,
    data: inicio.toISOString(),
    status: resumo.status || "unknown",
    total: stats.total || 0,
    aprovados: stats.passed || 0,
    falhos: stats.failed || 0,
    quebrados: stats.broken || 0,
    ignorados: stats.skipped || 0,
    duracaoMs: resumo.duration || 0,
    commit: resumo.commitSha || "",
    filtro: argumentos.join(" "),
    tamanhoMB: +(tamanhoPasta(destino) / 1024 / 1024).toFixed(1),
  };

  let execucoes = lerJson(arquivoExecucoes, []).filter((e) => e.id !== id);
  execucoes.unshift(execucao);

  // Retenção: remove as execuções mais antigas além do limite
  for (const antiga of execucoes.slice(MAX)) {
    fs.rmSync(path.join(pastaHistorico, antiga.id), { recursive: true, force: true });
  }
  execucoes = execucoes.slice(0, MAX);

  fs.writeFileSync(arquivoExecucoes, JSON.stringify(execucoes, null, 2));
  fs.writeFileSync(path.join(pastaHistorico, "index.html"), gerarIndice(execucoes));

  console.log(`\nRelatório arquivado em historico/${id} (${execucao.tamanhoMB} MB).`);
  console.log("Para ver o histórico: npm run historico");
}

function formatarDuracao(ms) {
  const s = Math.round(ms / 1000);
  return s >= 60 ? `${Math.floor(s / 60)}min ${s % 60}s` : `${s}s`;
}

function escapar(texto) {
  return String(texto).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}

function gerarIndice(execucoes) {
  const linhas = execucoes
    .map((e) => {
      const taxa = e.total ? Math.round((e.aprovados / e.total) * 100) : 0;
      const ok = e.falhos + e.quebrados === 0;
      const data = new Date(e.data).toLocaleString("pt-BR");
      return `
        <tr>
          <td>${escapar(data)}</td>
          <td><span class="status ${ok ? "ok" : "falha"}">${ok ? "Aprovada" : "Com falhas"}</span></td>
          <td class="num">${e.total}</td>
          <td class="num">${e.aprovados}</td>
          <td class="num">${e.falhos + e.quebrados}</td>
          <td class="num">${taxa}%</td>
          <td class="num">${formatarDuracao(e.duracaoMs)}</td>
          <td>${escapar(e.filtro || "completa")}</td>
          <td class="links">
            <a href="${e.id}/awesome/index.html">Relatório</a>
            <a href="${e.id}/dashboard/index.html">Dashboard</a>
          </td>
        </tr>`;
    })
    .join("");

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Histórico de Execuções</title>
<style>
  :root { --bg:#f6f7f9; --card:#fff; --texto:#1f2430; --sutil:#667085; --borda:#e4e7ec; --ok:#12805c; --okbg:#e7f6ef; --falha:#c4320a; --falhabg:#fdecea; --link:#5b3fd1; }
  @media (prefers-color-scheme: dark) { :root { --bg:#14161b; --card:#1d2027; --texto:#e7e9ee; --sutil:#9aa3b2; --borda:#2c313b; --ok:#4fd1a1; --okbg:#173a2e; --falha:#ff8a70; --falhabg:#3f1d16; --link:#a996ff; } }
  body { margin:0; background:var(--bg); color:var(--texto); font:14px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif; }
  main { max-width:1100px; margin:0 auto; padding:32px 16px; }
  h1 { font-size:22px; margin:0 0 4px; }
  p { color:var(--sutil); margin:0 0 24px; }
  .tabela { background:var(--card); border:1px solid var(--borda); border-radius:12px; overflow-x:auto; }
  table { width:100%; border-collapse:collapse; }
  th, td { padding:10px 14px; border-bottom:1px solid var(--borda); text-align:left; white-space:nowrap; }
  th { color:var(--sutil); font-weight:600; font-size:12px; text-transform:uppercase; letter-spacing:.03em; }
  tr:last-child td { border-bottom:0; }
  .num { text-align:right; font-variant-numeric:tabular-nums; }
  .status { padding:2px 8px; border-radius:999px; font-size:12px; font-weight:600; }
  .ok { color:var(--ok); background:var(--okbg); }
  .falha { color:var(--falha); background:var(--falhabg); }
  .links a { color:var(--link); margin-right:12px; text-decoration:none; font-weight:600; }
  .links a:hover { text-decoration:underline; }
</style>
</head>
<body>
<main>
  <h1>Histórico de execuções — Automação HealphHub</h1>
  <p>${execucoes.length} execução(ões) arquivada(s). Cada relatório contém os prints de cada step e o vídeo das features.</p>
  <div class="tabela">
    <table>
      <thead><tr><th>Data</th><th>Resultado</th><th class="num">Total</th><th class="num">Aprovados</th><th class="num">Falhas</th><th class="num">Sucesso</th><th class="num">Duração</th><th>Filtro</th><th>Abrir</th></tr></thead>
      <tbody>${linhas}</tbody>
    </table>
  </div>
</main>
</body>
</html>`;
}

module.exports = { arquivar };

if (require.main === module) arquivar();
