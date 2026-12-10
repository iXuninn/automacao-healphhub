export const NotificacoesElements = {
  botaoSino: '[data-cy="notif-btn"]',
  contador: "#notifUnreadBadge",
  painel: "#notifDropdown",
  abaNovas: '[data-cy="notif-tab-new"]',
  abaLidas: '[data-cy="notif-tab-read"]',
  lista: "#notificationsList",
  // Cada notificação é um <div onclick="handleNotificationClick(...)"> dentro da lista
  itens: '#notificationsList > div[onclick^="handleNotificationClick"]',
  botaoRecusarAmizade: '[data-cy="decline-friend-request"]',
  botaoLimparTudo: '[data-cy="clear-all-notifications"]',
};
