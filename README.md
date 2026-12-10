# Automação de testes E2E do HealphHub

Testes de ponta a ponta do [HealphHub](https://github.com/WillianFalcao/healphhub-new), escritos como cenários em português (Gherkin). Eles navegam pelo site como uma pessoa faria: clicam, preenchem formulários e conferem o que aparece na tela e o que foi gravado no servidor.

- **Ferramentas:** [Cypress](https://www.cypress.io/) 16, [Cucumber](https://github.com/badeball/cypress-cucumber-preprocessor) e relatório [Allure](https://allurereport.org/).
- **Cobertura:** 36 funcionalidades e mais de 450 cenários, sendo 99 de regressão (`@regressao`). Os cenários são de cadastro e login, feed, perfil, configurações, comunidades, chat, eventos, vagas, biblioteca, instituições, carteira, ajuda e mais.
- **Evidências:** vídeo de cada funcionalidade e prints dos passos, anexados ao relatório.
- **Mapa:** o que já está coberto, o que falta e os bugs encontrados ficam em [docs/mapa-de-cenarios.md](docs/mapa-de-cenarios.md).

## Como rodar no seu computador

### Pré-requisitos
- [Node.js](https://nodejs.org/) 24 e o Google Chrome.
- O **HealphHub rodando localmente** em `http://localhost:4000`, com o código na pasta irmã `../healphhub-new-main`. A suíte completa cria muitos acessos, então suba o servidor com os limites de requisição maiores:
  ```powershell
  cd ..\healphhub-new-main\backend
  $env:API_RATE_LIMIT_MAX="20000"; $env:AUTH_RATE_LIMIT_MAX="300"; node server.js
  ```

### Instalação
```powershell
npm install
```

Crie o arquivo `cypress.env.json` a partir do modelo [cypress.env.example.json](cypress.env.example.json), com o e-mail e a senha de uma **conta de teste** do seu HealphHub local. Esse arquivo fica fora do Git e nunca deve ser enviado.

### Comandos
| Comando | O que faz |
|---|---|
| `npm run test:report` | Suíte completa + relatório Allure + cópia do relatório em `historico/` |
| `npm run test:regressao` | Só os cenários `@regressao` |
| `npm run test:smoke` | Só os cenários `@smoke` (verificação rápida) |
| `npm run test:report:sem-prints` | Suíte completa sem prints por passo (mais rápida) |
| `npm run cy:open` | Abre o Cypress na tela, para rodar e depurar cenários um a um |
| `npm run allure:open` | Abre o último relatório |
| `npm run historico` | Abre o histórico de execuções |
| `npm run lint` | Confere o estilo do código |

Para rodar um arquivo só:
```powershell
npx cypress run --e2e --browser chrome --spec cypress/e2e/features/login.feature
```

### Opções (`--expose`)
Passe as opções em **um único** `--expose`, separadas por vírgula. Um segundo `--expose` apaga o primeiro.

| Opção | Valores |
|---|---|
| `evidencia` | `step` (padrão: print a cada passo), `cenario` (print no fim de cada cenário), `nenhuma` (só o print de falha e o vídeo) |
| `tags` | filtro de cenários, ex.: `@regressao`, `@chat and not @skip` |

Exemplo: `npm test -- --expose "evidencia=cenario,tags=@regressao"`

## Organização

```
cypress/
  e2e/features/          cenários (.feature) em português
  support/
    step_definitions/    o que cada passo do cenário faz
    pages/               ações e conferências de cada tela (page objects)
    elements/            seletores dos elementos de cada tela
    api/                 atalhos pela API (preparar dados, outras pessoas do cenário)
    hooks/               evidências e limpeza entre cenários
  plugins/
    pessoas.js           outras pessoas do cenário (contas descartáveis) agindo pela API
    banco.js             acesso pontual ao banco LOCAL (só dados de teste)
scripts/                 execução da suíte, relatório, histórico e esteira
docs/                    mapa de cenários e guia da esteira CI/CD
```

## Tags principais
| Tag | Significado |
|---|---|
| `@regressao` | Cenário essencial, roda em todo push e PR |
| `@smoke` | Verificação rápida do básico |
| `@logado` | Usa a conta de teste (só roda contra o site local) |
| `@skip @bug-B-XX` | Cenário pronto, pulado por causa de um bug conhecido (ver o mapa) |

## Regras da automação
- **Bugs do HealphHub não são corrigidos aqui.** O cenário é marcado com `@skip @bug-B-XX` e o bug é descrito no [mapa](docs/mapa-de-cenarios.md) com uma sugestão de correção.
- **Dados descartáveis.** Ações destrutivas só acontecem em contas descartáveis (`automacao.*@exemplo.com`) ou em dados com o prefixo `[Automação]`, e tudo é apagado no fim de cada cenário.
- **Nada de dinheiro real.** Pagamentos, saques e assinaturas vão no máximo até a tela de confirmação.
- **O banco só é acessado localmente** (`localhost`), e apenas para o que o site não permite fazer pela tela.

## Esteira CI/CD
A esteira do GitHub Actions ([.github/workflows/e2e.yml](.github/workflows/e2e.yml)) sobe um Postgres vazio e o HealphHub, cria uma conta de teste nova e roda:
- **a regressão**, a cada push e Pull Request;
- **a suíte completa**, todo dia às 06:00 (horário de Brasília) e sob demanda.

O resumo aparece na página da execução, e o relatório Allure, os vídeos e os prints ficam nos artefatos. Configuração e detalhes em [docs/ci-cd.md](docs/ci-cd.md).
