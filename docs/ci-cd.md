# Esteira CI/CD dos testes E2E

A esteira roda os testes sozinha no GitHub Actions, sem precisar do seu computador ligado.
O arquivo dela é [`.github/workflows/e2e.yml`](../.github/workflows/e2e.yml).

## O que acontece em cada execução

1. O GitHub liga uma máquina Linux temporária com um **Postgres vazio**.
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
| Push na `main` e Pull Request para a `main` | Regressão (`@regressao`) | rápida |
| Todo dia às 06:00 (horário de Brasília) | Completa | mais longa |
| Sob demanda (aba **Actions** → **Testes E2E** → **Run workflow**) | Você escolhe: regressão ou completa; pode escolher a branch do HealphHub | — |

## Configuração (uma vez só)

### 1. Colocar a automação no GitHub
1. Crie um repositório **privado** no GitHub (ex.: `automacao-healphhub`), sem README.
2. Envie a pasta `automacaohelphub-main` para ele. O jeito mais fácil é o **GitHub Desktop**: *File → Add local repository*, depois *Publish repository*.
3. O `.gitignore` já deixa de fora `cypress.env.json` (sua senha), `node_modules`, vídeos, prints e relatórios. Confira antes do primeiro envio: o `cypress.env.json` **não** pode aparecer na lista de arquivos.

### 2. Dar acesso ao código do HealphHub
O repositório do seu amigo (`WillianFalcao/healphhub-new`) é privado, então a esteira precisa de um acesso só de leitura. Há dois jeitos.

**Jeito recomendado: chave de implantação (deploy key).** Ela dá acesso só a esse repositório e só para leitura.
1. Gere um par de chaves (`ssh-keygen -t ed25519 -N "" -f chave`).
2. Cadastre o conteúdo de `chave` (a parte **privada**) como secret `HEALPHHUB_DEPLOY_KEY` no repositório da automação.
3. O dono do HealphHub abre o repositório dele → *Settings → Deploy keys → Add deploy key*, cola o conteúdo de `chave.pub` (a parte **pública**) e deixa **desmarcado** "Allow write access".
4. Apague o arquivo `chave` do computador.

**Alternativa: token de leitura**, criado pelo dono do repositório:
1. **Seu amigo**, que é o dono, acessa GitHub → *Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token*.
2. Em *Repository access*, ele escolhe **apenas** o repositório do HealphHub.
3. Em *Permissions → Repository permissions → Contents*, ele marca **Read-only**. Nada além disso.
4. Ele define uma validade (ex.: 1 ano) e te passa o token por um canal privado.

### 3. Cadastrar no repositório da automação
No repositório da automação, vá em *Settings → Secrets and variables → Actions*:

| Tipo | Nome | Valor |
|---|---|---|
| Variable | `HEALPHHUB_REPO` | `dono/nome` do repositório do HealphHub (ex.: `fulano/healphhub`) |
| Variable | `HEALPHHUB_REF` | *(opcional)* branch do HealphHub a testar (padrão: `main`) |
| Secret | `HEALPHHUB_DEPLOY_KEY` | a parte privada da chave de implantação do passo 2 (jeito recomendado) |
| Secret | `HEALPHHUB_TOKEN` | ou o token do passo 2 (alternativa) |

A esteira não precisa da sua senha nem do seu e-mail: ela cria uma conta própria a cada execução.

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
