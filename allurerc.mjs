import { defineConfig } from "allure";

export default defineConfig({
  name: "Automação HealphHub",
  output: "./allure-report",
  // Histórico das execuções: alimenta os gráficos de tendência do dashboard.
  // Não apague este arquivo entre execuções (ele está no .gitignore).
  historyPath: "./allure-history.jsonl",
  plugins: {
    // Relatório detalhado (cenários, steps, erros, screenshots)
    awesome: {
      options: {
        reportName: "Automação HealphHub",
        reportLanguage: "pt-BR",
        singleFile: false,
        groupBy: ["feature"],
      },
    },
    // Dashboard de métricas para acompanhamento e retrospectivas
    dashboard: {
      options: {
        reportName: "Métricas da Automação HealphHub",
        reportLanguage: "pt-BR",
        singleFile: false,
        layout: [
          { type: "currentStatus", title: "Status atual da suíte" },
          { type: "statusDynamics", title: "Evolução dos status por execução", limit: 20 },
          { type: "testBaseGrowthDynamics", title: "Crescimento da base de testes", limit: 20 },
          { type: "testResultSeverities", title: "Testes por severidade" },
          { type: "stabilityDistribution", title: "Estabilidade por funcionalidade", groupBy: "feature", limit: 20 },
          { type: "durations", title: "Distribuição de duração dos testes", groupBy: "none" },
          { type: "durationDynamics", title: "Evolução do tempo de execução", limit: 20 },
          { type: "statusTransitions", title: "Transições de status (novas falhas / correções)", limit: 20 },
        ],
      },
    },
  },
});
