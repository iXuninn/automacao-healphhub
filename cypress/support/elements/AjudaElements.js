export const AjudaElements = {
  tela: "#view-ajuda",
  voltarAoInicio: '#view-ajuda [data-cy="switch-tab-inicio"]',
  cartoes: "#view-ajuda a[onclick] h3",
  linksLegais: '#view-ajuda a[target="_blank"]',
  // Cada janela aberta por um cartão da página de Ajuda: a janela, os títulos das seções e o botão X
  janelas: {
    "Central de Ajuda": {
      janela: "#helpCenterModal",
      titulos: "#helpCenterModal h3",
      fechar: '[data-cy="close-help-center-modal"]',
      fecharRodape: '[data-cy="close-help-center-modal-2"]',
    },
    "Central de Proteção contra Golpes": {
      janela: "#protectionModal",
      titulos: "#protectionModal h3",
      fechar: '[data-cy="close-protection-modal"]',
      fecharRodape: '[data-cy="close-protection-modal-2"]',
    },
    "Relatar um Problema": {
      janela: "#reportModal",
      fechar: '[data-cy="close-report-modal"]',
      fecharRodape: '[data-cy="close-report-modal-2"]',
    },
  },
  relato: {
    formulario: "#reportFormContainer",
    tipo: "#reportType",
    mensagem: "#reportMessage",
    erro: "#reportFormError",
    enviar: '[data-cy="report-submit-button"]',
    sucesso: "#reportSuccessMessage",
    fecharSucesso: '[data-cy="close-report-modal-3"]',
  },
};
