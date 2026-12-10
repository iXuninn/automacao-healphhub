export const CarteiraElements = {
  telaIngressos: "#view-ingressos",
  saldoNosIngressos: "#ticketsWalletBalance",
  abrirCarteira: '[data-cy="open-wallet-modal-user"]',
  janela: "#walletModal",
  saldo: "#walletModalBalance",
  fechar: '[data-cy="close-wallet-modal"]',
  alternarSaque: '[data-cy="toggle-wallet-withdraw-form"]',
  formularioSaque: "#walletWithdrawForm",
  valor: "#walletWithdrawAmountInput",
  chavePix: "#walletWithdrawPixInput",
  erroSaque: "#walletWithdrawError",
  pedirSaque: '[data-cy="wallet-withdraw-submit-button"]',
  saques: "#walletWithdrawalsList",
  movimentacoes: "#walletActivityList",
  // Seções que só o administrador da plataforma vê
  secoesDeAdmin: ["#walletAdminQueueSection", "#walletAdminRevenueSection", "#walletAdminReconciliationSection"],
};
