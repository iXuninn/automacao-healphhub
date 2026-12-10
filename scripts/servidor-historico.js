#!/usr/bin/env node
/**
 * Servidor local para navegar pelo histórico de relatórios (historico/).
 * Os relatórios do Allure precisam de HTTP — abrir o index.html direto no navegador não funciona.
 * Uso: npm run historico   (porta padrão 5252, altere com PORTA=xxxx)
 */
const http = require("http");
const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");

const raiz = path.resolve(__dirname, "..", "historico");
const porta = Number(process.env.PORTA || 5252);
const tipos = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml",
  ".webm": "video/webm", ".mp4": "video/mp4", ".txt": "text/plain; charset=utf-8", ".woff2": "font/woff2",
};

if (!fs.existsSync(path.join(raiz, "index.html"))) {
  console.error("Nenhum histórico encontrado. Rode antes: npm run test:report");
  process.exit(1);
}

http
  .createServer((req, res) => {
    let caminho = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    let arquivo = path.normalize(path.join(raiz, caminho));
    if (!arquivo.startsWith(raiz)) { res.writeHead(403); return res.end(); }
    if (fs.existsSync(arquivo) && fs.statSync(arquivo).isDirectory()) arquivo = path.join(arquivo, "index.html");
    fs.readFile(arquivo, (erro, conteudo) => {
      if (erro) { res.writeHead(404); return res.end("Não encontrado"); }
      res.writeHead(200, { "Content-Type": tipos[path.extname(arquivo)] || "application/octet-stream" });
      res.end(conteudo);
    });
  })
  .listen(porta, "127.0.0.1", () => {
    const url = `http://localhost:${porta}`;
    console.log(`Histórico disponível em ${url}  (Ctrl+C para encerrar)`);
    if (!process.env.SEM_NAVEGADOR) {
      const abrir = process.platform === "darwin" ? "open" : process.platform === "win32" ? "start" : "xdg-open";
      exec(`${abrir} ${url}`);
    }
  });
