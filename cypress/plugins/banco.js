// Acesso ao banco LOCAL do HealphHub, só para o que o site não deixa fazer pela tela:
// 1) ligar e desligar a permissão de admin da plataforma de uma pessoa descartável dos testes. Com ela, a
// pessoa usa o PRÓPRIO SITE para verificar as instituições "[Automação]" (só instituição
// verificada publica vagas; a verificação real depende de análise humana) e para apagá-las no fim
// (o site só deixa admin apagar instituição). A permissão é desligada logo depois de cada uso;
// 2) marcar a verificação em duas etapas numa pessoa descartável (para virar admin/dona de uma página);
// 3) trocar o código de verificação de uma página de teste por um código fixo (o e-mail não sai localmente);
// 4) apagar as notificações que ficam órfãs quando uma instituição de teste é apagada (bug B-08);
// 5) apagar os relatos de problema enviados pelos testes (o site não tem tela para isso).
//
// Travas de segurança:
//  - só roda quando o site testado é local (baseUrl em localhost);
//  - lê o DATABASE_URL do backend/.env do HealphHub sem nunca mostrá-lo, e recusa banco fora de localhost;
//  - só altera pessoas descartáveis (email automacao.*@exemplo.com) e só apaga notificação que
//    aponta para instituição que não existe mais, ou relato "[Automação]" da conta de teste.
const fs = require("fs");
const path = require("path");

const EMAIL_DESCARTAVEL = "automacao.%@exemplo.com";
const HOSTS_LOCAIS = ["localhost", "127.0.0.1", "::1"];
const PREFIXO_INSTITUICAO = "[Automação]";
// Código fixo dos pedidos de verificação nos testes ("246810"), já no formato bcrypt que o backend
// compara. Não é segredo: só vale para pedidos de instituições de teste no banco local.
const HASH_DO_CODIGO = "$2a$10$3WjzpMUOFDHgQKrju6ghxuUt.cJH73GPJ7NDQDHZEYdyU3J1xFAJm";

function ehLocal(url) {
  return HOSTS_LOCAIS.includes(new URL(url).hostname.replace(/^\[|\]$/g, ""));
}

function lerUrlDoBanco() {
  const arquivo =
    process.env.HEALPHHUB_BACKEND_ENV || path.resolve(__dirname, "..", "..", "..", "healphhub-new-main", "backend", ".env");
  if (!fs.existsSync(arquivo)) throw new Error("Arquivo .env do backend do HealphHub não encontrado.");
  const linha = fs
    .readFileSync(arquivo, "utf8")
    .split(/\r?\n/)
    .find((texto) => /^\s*DATABASE_URL\s*=/.test(texto));
  if (!linha) throw new Error("DATABASE_URL não está no .env do backend.");
  const url = linha.replace(/^\s*DATABASE_URL\s*=\s*/, "").replace(/^["']|["']$/g, "");
  if (!ehLocal(url)) throw new Error("O banco não é local: os testes só mexem no banco em localhost.");
  return url;
}

async function executar(sql, parametros) {
  const { Client } = require("pg");
  const cliente = new Client({ connectionString: lerUrlDoBanco() });
  await cliente.connect();
  try {
    return await cliente.query(sql, parametros);
  } finally {
    await cliente.end();
  }
}

// Email da conta de teste, do cypress.env.json (arquivo local, fora do git)
function lerEmailDaConta() {
  const arquivo = path.resolve(__dirname, "..", "..", "cypress.env.json");
  const email = fs.existsSync(arquivo) ? JSON.parse(fs.readFileSync(arquivo, "utf8")).USUARIO_EMAIL : null;
  if (!email) throw new Error("USUARIO_EMAIL não está no cypress.env.json.");
  return email;
}

function criarTasks(baseUrl) {
  return {
    async bancoDefinirAdminDaPessoa({ id, admin }) {
      if (!ehLocal(baseUrl)) throw new Error("Acesso ao banco só é permitido testando o site local.");
      const { rowCount } = await executar("UPDATE users SET is_platform_admin = $1 WHERE id = $2 AND email LIKE $3", [
        admin ? 1 : 0,
        id,
        EMAIL_DESCARTAVEL,
      ]);
      if (rowCount !== 1) throw new Error(`Pessoa ${id} não encontrada ou não é descartável.`);
      return null;
    },

    // Marca a verificação em duas etapas como ativa (ou não) numa pessoa descartável. Aceitar o papel
    // de administrador de uma página e receber a propriedade dela exigem 2FA. Nada além da marcação
    // muda: a pessoa já está logada (o login não é refeito) e apaga a conta só com a senha.
    async bancoDefinir2FADaPessoa({ id, ativo }) {
      if (!ehLocal(baseUrl)) throw new Error("Acesso ao banco só é permitido testando o site local.");
      const { rowCount } = await executar("UPDATE users SET totp_enabled = $1 WHERE id = $2 AND email LIKE $3", [
        ativo ? 1 : 0,
        id,
        EMAIL_DESCARTAVEL,
      ]);
      if (rowCount !== 1) throw new Error(`Pessoa ${id} não encontrada ou não é descartável.`);
      return null;
    },

    // O código de verificação de uma página vai por e-mail (no ambiente local, sem SMTP, só aparece
    // no console do servidor). Troca o código do pedido mais recente que aguarda código numa
    // instituição "[Automação]" pelo código fixo dos testes (CODIGO_VERIFICACAO). Devolve o id do pedido.
    async bancoDefinirCodigoDaVerificacao({ idInstituicao }) {
      if (!ehLocal(baseUrl)) throw new Error("Acesso ao banco só é permitido testando o site local.");
      const { rows } = await executar(
        `UPDATE institution_verification_requests r SET code_hash = $1
         WHERE r.id = (
           SELECT r2.id FROM institution_verification_requests r2 JOIN institutions i ON i.id = r2.institution_id
           WHERE r2.institution_id = $2 AND r2.status = 'awaiting_code' AND i.name LIKE $3
           ORDER BY r2.id DESC LIMIT 1)
         RETURNING r.id`,
        [HASH_DO_CODIGO, idInstituicao, `${PREFIXO_INSTITUICAO}%`]
      );
      if (rows.length !== 1) throw new Error(`Nenhum pedido aguardando código na instituição ${idInstituicao}.`);
      return rows[0].id;
    },

    // Contorno do bug B-08: apagar uma instituição não apaga as notificações dela (ficam "órfãs",
    // com o nome em branco). Apaga SÓ as notificações da conta de teste (USUARIO_EMAIL do
    // cypress.env.json) que apontam para instituição que não existe mais. Devolve quantas apagou.
    async bancoApagarNotificacoesOrfas() {
      if (!ehLocal(baseUrl)) throw new Error("Acesso ao banco só é permitido testando o site local.");
      const emailDaConta = lerEmailDaConta();
      const { rowCount } = await executar(
        `DELETE FROM notifications n
         USING users u
         WHERE u.id = n.user_id AND u.email = $1 AND n.entity_type = 'institution'
           AND NOT EXISTS (SELECT 1 FROM institutions i WHERE i.id = n.entity_id)`,
        [emailDaConta]
      );
      return rowCount;
    },

    // Apaga as mensagens de contato que os testes enviaram (o site não tem tela para isso):
    //  - "Relatar um Problema" da conta de teste, com a mensagem começando por "[Automação]";
    //  - formulário público (contato.html) com e-mail descartável e assunto "[Automação]".
    // Devolve quantas apagou.
    async bancoApagarRelatosDeTeste() {
      if (!ehLocal(baseUrl)) throw new Error("Acesso ao banco só é permitido testando o site local.");
      const { rowCount } = await executar(
        `DELETE FROM contact_messages
         WHERE (email = $1 AND message LIKE $2) OR (email LIKE $3 AND subject LIKE $2)`,
        [lerEmailDaConta(), `${PREFIXO_INSTITUICAO}%`, EMAIL_DESCARTAVEL]
      );
      return rowCount;
    },
  };
}

module.exports = { criarTasks };
