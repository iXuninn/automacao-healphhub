const { defineConfig } = require("cypress");
const createBundler = require("@bahmutov/cypress-esbuild-preprocessor");
const { addCucumberPreprocessorPlugin } = require("@badeball/cypress-cucumber-preprocessor");
const { createEsbuildPlugin } = require("@badeball/cypress-cucumber-preprocessor/esbuild");
const { allureCypress } = require("allure-cypress/reporter");
const cypressOnFix = require("cypress-on-fix");
const { generateSync } = require("otplib");
const { criarTasks: criarTasksDePessoas } = require("./cypress/plugins/pessoas");
const { criarTasks: criarTasksDoBanco } = require("./cypress/plugins/banco");

// Conta criada pelo cenário de cadastro, guardada aqui (processo do Node) para os cenários seguintes.
// O Cypress limpa cookies e localStorage entre cenários, mas este valor dura a execução inteira.
let contaCriada = null;
let sessaoUsuario = null;
// Massa de dados criada uma vez por execução e reaproveitada (ex.: pessoa para a busca)
const dadosCompartilhados = {};

module.exports = defineConfig({
  e2e: {
    // Padrão: HealphHub rodando localmente (backend/ do projeto healphhub, `node server.js`).
    // Para testar outro ambiente: $env:BASE_URL="https://healphhub.com"; npm.cmd run test:report
    baseUrl: process.env.BASE_URL || "http://localhost:4000",
    specPattern: "cypress/e2e/features/**/*.feature",
    supportFile: "cypress/support/e2e.js",
    experimentalRunAllSpecs: true,
    viewportWidth: 1366,
    viewportHeight: 768,

    // ---------- Evidências ----------
    // Vídeo de cada feature (anexado a todos os cenários dela no Allure)
    video: true,
    videoCompression: 32,
    // Print automático quando um cenário falha
    screenshotOnRunFailure: true,
    // A limpeza das pastas é feita pelo scripts/executar.js (a lixeira do macOS falha no Cypress)
    trashAssetsBeforeRuns: false,

    // Variáveis públicas (Cypress 16: Cypress.expose). Na linha de comando: --expose evidencia=cenario
    expose: {
      // "step"    -> print ao final de cada step do Gherkin (padrão)
      // "cenario" -> print apenas ao final de cada cenário
      // "nenhuma" -> sem prints extras (apenas print de falha e vídeo)
      evidencia: "step",
    },

    async setupNodeEvents(cypressOn, config) {
      // cypress-on-fix permite que Cucumber e Allure registrem os mesmos eventos sem se sobrescreverem
      const on = cypressOnFix(cypressOn);

      await addCucumberPreprocessorPlugin(on, config);

      on("task", {
        // Código de 6 dígitos do autenticador (TOTP), igual ao Google Authenticator geraria
        gerarCodigo2FA(segredo) {
          return generateSync({ secret: segredo });
        },
        salvarConta(conta) {
          contaCriada = conta;
          return null;
        },
        obterConta() {
          return contaCriada;
        },
        // Sessão da conta de teste (cookies + usuário do localStorage), reaproveitada entre cenários
        // e entre arquivos .feature da mesma execução (ver cypress/support/sessao.js)
        salvarSessao(sessao) {
          sessaoUsuario = sessao;
          return null;
        },
        obterSessao() {
          return sessaoUsuario;
        },
        guardarDado({ chave, valor }) {
          dadosCompartilhados[chave] = valor;
          return null;
        },
        obterDado(chave) {
          return dadosCompartilhados[chave] ?? null;
        },
        // Apaga um arquivo baixado pelo teste (ex.: exportação com dados pessoais da conta)
        apagarArquivo(caminho) {
          require("fs").rmSync(caminho, { force: true });
          return null;
        },
        // Outras pessoas dos cenários, agindo pelo Node (ver cypress/plugins/pessoas.js)
        ...criarTasksDePessoas(config.baseUrl),
        // Banco local: admin de pessoas descartáveis e notificações órfãs (ver cypress/plugins/banco.js)
        ...criarTasksDoBanco(config.baseUrl),
      });

      // Janela do tamanho do viewport e escala 1x: prints nítidos e leves. Em telas retina o padrão
      // é 2x (prints de ~1,3 MB cada no Electron). Por isso scripts/executar.js usa o Chrome.
      on("before:browser:launch", (browser, launchOptions) => {
        const { viewportWidth: largura, viewportHeight: altura } = config;
        if (browser.name === "electron") {
          launchOptions.preferences.width = largura;
          launchOptions.preferences.height = altura;
        } else if (browser.family === "chromium") {
          // +200px de altura para a barra do navegador não "comer" parte do viewport
          launchOptions.args.push(`--window-size=${largura},${altura + 200}`, "--force-device-scale-factor=1");
          // Navegador sempre em português: na esteira (máquina em inglês) as telas antes do login
          // poderiam aparecer em inglês, e os cenários procuram os textos em português
          launchOptions.args.push("--lang=pt-BR");
          launchOptions.preferences.default.intl = { accept_languages: "pt-BR,pt" };
          // Sem gerenciador de senhas no navegador de teste: evita o pop-up "Mude sua senha"
          // (vazamento de dados) e o "Salvar senha?", que ficam abertos por cima do site.
          // Completa a lista --disable-features do próprio Cypress (se houver) em vez de criar outra:
          // o Chrome só considera a última, e a do Cypress se perderia.
          const desligar = "PasswordLeakDetection,PasswordManagerOnboarding";
          const indice = launchOptions.args.findIndex((arg) => arg.startsWith("--disable-features="));
          if (indice >= 0) launchOptions.args[indice] += `,${desligar}`;
          else launchOptions.args.push(`--disable-features=${desligar}`);
          launchOptions.preferences.default.credentials_enable_service = false;
          launchOptions.preferences.default.profile = {
            ...launchOptions.preferences.default.profile,
            password_manager_enabled: false,
            password_manager_leak_detection: false,
          };
        }
        return launchOptions;
      });

      on(
        "file:preprocessor",
        createBundler({ plugins: [createEsbuildPlugin(config)] })
      );

      allureCypress(on, config, {
        resultsDir: "allure-results",
        videoOnFailOnly: false,
        // Passos automáticos a partir dos comandos do Cypress DESLIGADOS: na área logada (login que
        // navega para outra página) o allure-cypress 3.14 trava o executor ao ler esses comandos no
        // fim do teste. Os passos do Gherkin são registrados em cypress/support/hooks/evidencias.js.
        stepsFromCommands: { enabled: false },
        environmentInfo: {
          os: process.platform,
          node: process.version,
          baseUrl: config.baseUrl,
          evidencia: config.expose?.evidencia,
        },
      });

      return config;
    },
  },
});
