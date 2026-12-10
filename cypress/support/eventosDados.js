// Dados comuns dos eventos criados pelos testes (todo título começa com "[Automação]")
export const PREFIXO_EVENTO = "[Automação]";

export const EVENTO_PADRAO = {
  date: "20 de março de 2027",
  location: "Centro de Convenções, Pelotas - RS",
  description: "Evento criado pelos testes automatizados.",
  type: "Presencial",
};

// Inteira R$ 100, meia R$ 50, 10 ingressos
export const COM_INGRESSOS = { sellTickets: true, ticketPriceFull: 100, ticketPriceHalf: 50, ticketQuantity: 10 };
