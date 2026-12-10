import { CarteiraElements as el } from "../elements/CarteiraElements";

// Carteira da conta (menu do usuário > Gerenciar Ingressos > Carteira).
// SEGURANÇA: nenhum teste chega a pedir um saque de verdade. A conta de teste tem saldo zero e os
// pedidos que chegam ao servidor usam um valor muito acima do saldo, conferido antes do envio.
const SEM_LOG = { log: false };
const ORIGEM = () => ({ Origin: Cypress.config("baseUrl") });
const ROTA_SAQUES = "**/api/web/wallet/withdrawals";

// O valor aparece com espaço comum ou espaço fixo depois do "R$", conforme o navegador.
// should com função: o Cypress repete a leitura até o valor chegar da API
function validarValor(seletor, esperado) {
  cy.get(seletor).should(($el) => expect($el.text().replace(/\s+/g, " ").trim()).to.eq(esperado));
}

class CarteiraPage {
  validarTelaDeIngressos() {
    cy.get(el.telaIngressos).should("be.visible").and("contain", "Gerenciamento de Ingressos");
  }

  validarSaldoNosIngressos(saldo) {
    validarValor(el.saldoNosIngressos, saldo);
  }

  abrir() {
    cy.intercept("GET", "**/api/web/wallet/summary*").as("resumoDaCarteira");
    cy.intercept("GET", `${ROTA_SAQUES}?*`).as("listaDeSaques");
    cy.get(el.abrirCarteira).click();
    cy.wait(["@resumoDaCarteira", "@listaDeSaques"]);
    cy.get(el.janela).should("be.visible");
  }

  fechar() {
    cy.get(el.fechar).click();
    cy.get(el.janela).should("not.be.visible");
  }

  validarSaldo(saldo) {
    validarValor(el.saldo, saldo);
  }

  validarSemSaques() {
    cy.get(el.saques).should("contain", "Nenhum saque solicitado ainda.");
  }

  validarSemMovimentacoes() {
    cy.get(el.movimentacoes).should("contain", "Nenhuma movimentação ainda.");
  }

  validarSemSecoesDeAdmin() {
    el.secoesDeAdmin.forEach((secao) => cy.get(secao).should("not.be.visible"));
  }

  alternarFormularioDeSaque() {
    cy.get(el.alternarSaque).click();
  }

  validarFormularioDeSaque(visivel) {
    cy.get(el.formularioSaque).should(visivel ? "be.visible" : "not.be.visible");
  }

  preencherSaque(valor, chave) {
    cy.get(el.valor).clear();
    if (valor) cy.get(el.valor).type(valor, { delay: 0 });
    cy.get(el.chavePix).clear();
    if (chave) cy.get(el.chavePix).type(chave, { delay: 0 });
  }

  // Validação da própria tela: o espião prova que nenhum pedido saiu
  pedirSaqueBarradoNaTela() {
    const espiao = cy.spy().as("pedidoDeSaque");
    cy.intercept("POST", ROTA_SAQUES, espiao);
    cy.get(el.pedirSaque).click();
  }

  validarNenhumPedidoEnviado() {
    cy.get(el.erroSaque).should("be.visible");
    cy.get("@pedidoDeSaque").should("not.have.been.called");
  }

  // Trava: só envia se o valor for maior que o saldo, para o servidor obrigatoriamente recusar
  pedirSaqueRecusadoPeloServidor(idConta, valor) {
    cy.request({ url: `/api/web/wallet/summary?ownerType=user&ownerId=${idConta}`, headers: ORIGEM(), ...SEM_LOG })
      .its("body.wallet.balance", SEM_LOG)
      .then((saldo) => {
        if (!(Number(valor) > Number(saldo))) throw new Error(`Valor ${valor} não é maior que o saldo ${saldo}: o saque poderia ser aceito.`);
      });
    cy.intercept("POST", ROTA_SAQUES).as("pedidoDeSaque");
    cy.get(el.pedirSaque).click();
    cy.wait("@pedidoDeSaque").its("response.statusCode").should("eq", 400);
  }

  validarErroDoSaque(mensagem) {
    cy.get(el.erroSaque).should("be.visible").and("have.text", mensagem);
  }

  // Confere pela API que a conta continua sem nenhum saque e com o mesmo saldo
  validarNadaFoiCriado(idConta, saldo) {
    const consulta = `ownerType=user&ownerId=${idConta}`;
    cy.request({ url: `/api/web/wallet/withdrawals?${consulta}`, headers: ORIGEM(), ...SEM_LOG }).its("body.withdrawals").should("have.length", 0);
    cy.request({ url: `/api/web/wallet/summary?${consulta}`, headers: ORIGEM(), ...SEM_LOG }).its("body.wallet.balance")
      .then((atual) => expect(Number(atual)).to.eq(saldo));
  }
}

export default new CarteiraPage();
