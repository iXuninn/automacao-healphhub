// Área logada (allpages.html), servida em "/" para quem tem sessão válida
export const AppElements = {
  listaPostsFeed: "#feedPostsList",

  // Abas do menu principal (desktop): inicio, comunidades, instituicoes, marketplace, eventos, biblioteca
  abaMenu: (aba) => `[data-cy="switch-tab-${aba}"]`,
  tela: (aba) => `#view-${aba}`,

  // Topo
  botaoTema: '[data-cy="theme-toggle-btn"]',
  iconeTema: "#themeIcon",
  botaoMenuUsuario: '[data-cy="toggle-dropdown-user-dropdown"]',
  menuUsuario: "#userDropdown",
  itensMenuUsuario: "#userDropdown a",
  nomeMenuUsuario: '#userDropdown [data-current-user="name"]',
  emailMenuUsuario: '#userDropdown [data-current-user="email"]',

  // Componentes globais (assets/js/notify.js)
  avisos: "#toastContainer",
  botaoConfirmarDialogo: '[data-cy="notify-confirm"]',
  botaoFecharBoasVindas: '[data-cy="onboarding-close"]',
};
