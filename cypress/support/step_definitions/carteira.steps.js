import { When, Then } from "@badeball/cypress-cucumber-preprocessor";
import CarteiraPage from "../pages/CarteiraPage";
import AppPage from "../pages/AppPage";
import { idDaContaDeTeste } from "../api/PessoaApi";

// SEGURANÇA: a conta de teste tem saldo zero. Nenhum passo leva a um saque aceito (ver CarteiraPage).

When("abro o gerenciamento de ingressos", () => {
  AppPage.abrirMenuUsuario();
  AppPage.clicarNoMenuUsuario("Gerenciar Ingressos");
  CarteiraPage.validarTelaDeIngressos();
});

When("abro a minha carteira", () => {
  CarteiraPage.abrir();
});

When("fecho a carteira", () => {
  CarteiraPage.fechar();
});

Then("o saldo do gerenciamento de ingressos deve ser {string}", (saldo) => {
  CarteiraPage.validarSaldoNosIngressos(saldo);
});

Then("o saldo da carteira deve ser {string}", (saldo) => {
  CarteiraPage.validarSaldo(saldo);
});

Then("a carteira não deve ter saques nem movimentações", () => {
  CarteiraPage.validarSemSaques();
  CarteiraPage.validarSemMovimentacoes();
});

Then("não devo ver as áreas de administrador da carteira", () => {
  CarteiraPage.validarSemSecoesDeAdmin();
});

When("abro o formulário de saque", () => {
  CarteiraPage.alternarFormularioDeSaque();
  CarteiraPage.validarFormularioDeSaque(true);
});

When("recolho o formulário de saque", () => {
  CarteiraPage.alternarFormularioDeSaque();
});

Then("o formulário de saque deve estar recolhido", () => {
  CarteiraPage.validarFormularioDeSaque(false);
});

When("peço um saque de {string} para a chave PIX {string}", (valor, chave) => {
  CarteiraPage.preencherSaque(valor, chave);
  CarteiraPage.pedirSaqueBarradoNaTela();
});

When("peço um saque de {string} acima do saldo para a chave PIX {string}", (valor, chave) => {
  CarteiraPage.preencherSaque(valor, chave);
  idDaContaDeTeste().then((id) => CarteiraPage.pedirSaqueRecusadoPeloServidor(id, valor));
});

Then("devo ver o erro do saque {string}", (mensagem) => {
  CarteiraPage.validarErroDoSaque(mensagem);
});

Then("o pedido de saque não deve ser enviado", () => {
  CarteiraPage.validarNenhumPedidoEnviado();
});

Then("nenhum saque deve ser criado e o saldo deve continuar zerado", () => {
  CarteiraPage.validarSemSaques();
  idDaContaDeTeste().then((id) => CarteiraPage.validarNadaFoiCriado(id, 0));
});
