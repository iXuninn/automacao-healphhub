# Esteira CI/CD dos testes E2E

A esteira roda os testes sozinha no GitHub Actions, sem precisar do seu computador ligado.
O arquivo dela é [`.github/workflows/e2e.yml`](../.github/workflows/e2e.yml).

## O que acontece em cada execução

1. O GitHub liga uma máquina Linux temporária com um **Postgres vazio** (imagem oficial, baixada do espelho da AWS: o Docker Hub às vezes bloqueia as máquinas do GitHub).
2. Baixa este projeto e o código do HealphHub (do repositório do seu amigo).
3. Sobe o HealphHub. Ele cria todas as tabelas sozinho ao iniciar.
4. Cria uma **conta de teste nova** ([`scripts/ci/criar-conta-de-teste.js`](../scripts/ci/criar-conta-de-teste.js)). O e-mail e a senha são sorteados e só existem nessa execução.
5. Roda o lint e os testes no Chrome, em português.
6. Publica o resultado (veja "Onde ver o resultado").
7. A máquina é apagada no fim, com o banco e a conta junto. Nenhum dado real é usado.

Como no ambiente local, a esteira não tem e-mail, pagamento, S3 nem CAPTCHA. Os cenários que dependem disso continuam como ⚠️ no mapa.

## Quando roda

| Quando | Suíte | Tempo aproximado |
|---|---|---|
| Push na `main` e Pull Request para a `main` | Regressão (`@regressao`, 104 cenários) | cerca de 12 min |
| Todo dia às 06:00 (horário de Brasília) | Completa (458 cenários) | cerca de 33 min |
| Sob demanda (aba **Actions** → **Testes E2E** → **Run workflow**) | Você escolhe: regressão ou completa; pode escolher a branch do HealphHub | — |

Mudanças só em documentação (`docs/` e arquivos `.md`) não disparam a regressão.

## Se a esteira falhar

| Passo que falhou | Causa mais provável | O que fazer |
|---|---|---|
| Initialize containers | O registro de imagens recusou o download do Postgres | Rodar de novo (*Re-run jobs*) |
| Baixar o HealphHub | O token `HEALPHHUB_TOKEN` venceu (validade de 90 dias, a partir de 10/12/2026) | Criar outro token e substituir o secret (passo 2 abaixo) |
| Liberar os limites de requisição | O `server.js` do HealphHub mudou | Revisar esse passo no workflow |
| Subir o HealphHub | Erro do próprio HealphHub ao iniciar | Baixar o artefato `log-do-servidor` |
| Rodar os testes | Um ou mais cenários falharam | Ver a lista no resumo da execução e o vídeo e os prints nos artefatos |

## Configuração (uma vez só)

### 1. Colocar a automação no GitHub
1. Crie um repositório **privado** no GitHub (ex.: `automacao-healphhub`), sem README.
2. Envie a pasta `automacaohelphub-main` para ele. O jeito mais fácil é o **GitHub Desktop**: *File → Add local repository*, depois *Publish repository*.
3. O `.gitignore` já deixa de fora `cypress.env.json` (sua senha), `node_modules`, vídeos, prints e relatórios. Confira antes do primeiro envio: o `cypress.env.json` **não** pode aparecer na lista de arquivos.

### 2. Dar acesso ao código do HealphHub
O repositório `WillianFalcao/healphhub-new` é privado, então a esteira precisa de um acesso de leitura.

**Hoje (desde 10/12/2026): token clássico do iXuninn.** Criado em *github.com/settings/tokens/new*, com o escopo `repo` e validade de 90 dias, e cadastrado como secret `HEALPHHUB_TOKEN`.
- Ele dá acesso a todos os repositórios privados da conta, por isso fica só no secret e nunca em arquivo ou conversa.
- **Quando vencer**, a esteira para no passo "Baixar o HealphHub" com *could not read* ou *Bad credentials*. Crie outro igual e substitua o secret.
- O token "fine-grained" não serve: ele só alcança repositórios da própria conta ou de organizações, não os de outra pessoa.

**Melhor opção, quando o dono puder: chave de implantação (deploy key).** Só lê esse repositório e não vence. Só o dono do repositório pode cadastrar (colaborador não vê *Settings → Deploy keys*).
1. Gere um par de chaves (`ssh-keygen -t ed25519 -N "" -f chave`).
2. Cadastre o conteúdo de `chave` (parte **privada**) como secret `HEALPHHUB_DEPLOY_KEY` no repositório da automação e apague o arquivo.
3. O dono abre o repositório dele → *Settings → Deploy keys → Add deploy key*, cola o `chave.pub` (parte **pública**) e deixa **desmarcado** "Allow write access".
4. Com a chave funcionando, apague o secret `HEALPHHUB_TOKEN` e revogue o token em *github.com/settings/tokens*. Se os dois secrets existirem, a esteira usa a chave.

### 3. Cadastrar no repositório da automação
No repositório da automação, vá em *Settings → Secrets and variables → Actions*:

| Tipo | Nome | Valor |
|---|---|---|
| Variable | `HEALPHHUB_REPO` | `dono/nome` do repositório do HealphHub (ex.: `fulano/healphhub`) |
| Variable | `HEALPHHUB_REF` | *(opcional)* branch do HealphHub a testar (padrão: `main`) |
| Secret | `HEALPHHUB_TOKEN` | o token do passo 2 (em uso hoje) |
| Secret | `HEALPHHUB_DEPLOY_KEY` | *(opcional)* a parte privada da chave de implantação; tem prioridade sobre o token |

A esteira não precisa da sua senha nem do seu e-mail: ela cria uma conta própria a cada execução.

> **Limites de requisição:** o `main` do HealphHub tem os limites fixos (300 e 10 a cada 15 min), e a regressão passa disso. O passo *Liberar os limites de requisição (só na esteira)* faz esses limites lerem o `.env` apenas na cópia temporária; nada é enviado ao repositório do HealphHub.

### 4. Bloquear merge com teste falhando (opcional)
Em *Settings → Branches → Add branch ruleset* (ou *Branch protection rule*) para a `main`, marque **Require status checks to pass** e escolha o check **e2e**. A partir daí, um PR com teste falhando não pode ser mesclado.

## Onde ver o resultado
Na aba **Actions**, abra a execução:
- **Resumo** no topo da página: quantos cenários passaram, falharam e foram pulados, e quais falharam.
- **Artifacts** no fim da página:
  - `relatorio-allure-...`: baixe, descompacte e abra com `npx allure open allure-report`;
  - `evidencias-...`: vídeos de cada feature e prints dos cenários;
  - `log-do-servidor`: o que o HealphHub escreveu no console, útil quando algo quebra no backend.

Os artefatos ficam guardados por 14 dias.

## Próximos passos (no mapa: CI-05 e CI-07)
- Publicar o relatório Allure no GitHub Pages, para abrir direto no navegador.
- Dividir a suíte completa em várias máquinas em paralelo, para encurtar o tempo.
- Disparar a esteira também quando seu amigo fizer push no HealphHub. Isso exige um pequeno workflow no repositório dele.
