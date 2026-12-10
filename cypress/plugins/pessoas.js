// "Outras pessoas" dos cenários (amizade, chat, comunidades...): contas descartáveis criadas pela
// API que agem pelo Node, cada uma com seus próprios cookies. Assim a sessão do navegador (a conta
// de teste) nunca é trocada nem recarregada para a outra pessoa responder, aceitar, enviar etc.
//
// Os cookies ficam só na memória desta execução. O token de acesso dura 15 min: num 401 a pessoa
// renova a sessão (/api/web/auth/refresh) e repete a chamada uma vez.

const pessoas = new Map(); // chave -> { cookies: Map(nome -> valor), dados }

function lerCookies(resposta, cookies) {
  const lista = typeof resposta.headers.getSetCookie === "function" ? resposta.headers.getSetCookie() : [];
  lista.forEach((linha) => {
    const [par] = linha.split(";");
    const igual = par.indexOf("=");
    cookies.set(par.slice(0, igual).trim(), par.slice(igual + 1).trim());
  });
}

function cabecalhoCookies(cookies) {
  return [...cookies].map(([nome, valor]) => `${nome}=${valor}`).join("; ");
}

async function chamar(baseUrl, cookies, metodo, caminho, corpo) {
  const resposta = await fetch(`${baseUrl}${caminho}`, {
    method: metodo,
    headers: {
      Origin: baseUrl, // o backend bloqueia POST/PUT/DELETE sem Origin (proteção CSRF)
      Cookie: cabecalhoCookies(cookies),
      ...(corpo === undefined ? {} : { "Content-Type": "application/json" }),
    },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });
  lerCookies(resposta, cookies);
  const texto = await resposta.text();
  let body = texto;
  try {
    body = JSON.parse(texto);
  } catch {
    // resposta sem JSON: devolve o texto
  }
  return { status: resposta.status, body };
}

function criarTasks(baseUrl) {
  return {
    // corpo = o mesmo do cadastro pela API (ver corpoCadastro em ContaApi.js)
    async pessoaCriar({ chave, corpo }) {
      const cookies = new Map();
      const { status, body } = await chamar(baseUrl, cookies, "POST", "/api/web/auth/signup", corpo);
      if (status !== 201) throw new Error(`Cadastro da pessoa "${chave}" falhou (${status}): ${JSON.stringify(body)}`);
      const dados = { id: body.user.id, nome: body.user.name, email: body.user.email };
      // A senha fica só aqui no Node (para a pessoa apagar a própria conta no fim do cenário)
      pessoas.set(chave, { cookies, dados, senha: corpo.password });
      return dados;
    },

    // A pessoa apaga a própria conta: leva junto amizades, conversas 1:1, publicações etc.
    async pessoaExcluir(chave) {
      const pessoa = pessoas.get(chave);
      if (!pessoa) return null;
      const pedir = async (metodo, caminho, corpo) => {
        let resposta = await chamar(baseUrl, pessoa.cookies, metodo, caminho, corpo);
        if (resposta.status === 401) {
          await chamar(baseUrl, pessoa.cookies, "POST", "/api/web/auth/refresh");
          resposta = await chamar(baseUrl, pessoa.cookies, metodo, caminho, corpo);
        }
        return resposta;
      };
      // Bug B-03: apagar a conta de quem é dono de um grupo do chat dá erro 500 (chave estrangeira
      // conversations.owner_id). Antes, a pessoa sai dos grupos (a posse passa para outro membro).
      const { body } = await pedir("GET", "/api/web/chat/conversations");
      for (const grupo of (body.conversations || []).filter((conversa) => conversa.is_group && conversa.is_active_member)) {
        await pedir("DELETE", `/api/web/chat/conversations/${grupo.conversation_id}/participants/${pessoa.dados.id}`);
      }
      const { status } = await pedir("DELETE", "/api/web/users/me", { password: pessoa.senha });
      if (status !== 200) throw new Error(`A pessoa "${chave}" não conseguiu apagar a conta (${status}).`);
      pessoas.delete(chave);
      return status;
    },

    pessoaObter(chave) {
      return pessoas.get(chave)?.dados ?? null;
    },

    // Chamada de API feita pela pessoa. Devolve { status, body } (não falha por status)
    async pessoaRequisicao({ chave, metodo = "GET", caminho, corpo }) {
      const pessoa = pessoas.get(chave);
      if (!pessoa) throw new Error(`Pessoa "${chave}" não existe nesta execução.`);
      let resposta = await chamar(baseUrl, pessoa.cookies, metodo, caminho, corpo);
      if (resposta.status === 401) {
        await chamar(baseUrl, pessoa.cookies, "POST", "/api/web/auth/refresh");
        resposta = await chamar(baseUrl, pessoa.cookies, metodo, caminho, corpo);
      }
      return resposta;
    },
  };
}

module.exports = { criarTasks };
