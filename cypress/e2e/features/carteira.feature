# language: pt
@logado @carteira
Funcionalidade: Carteira
  Como usuário logado
  Quero ver o saldo da minha carteira e pedir saques por PIX
  Para receber o dinheiro das vendas de ingressos

  # Segurança: a conta de teste tem saldo zero e nenhum cenário conclui um saque.
  # Os pedidos que chegam ao servidor usam um valor maior que o saldo (conferido antes do envio).

  Contexto:
    Dado que estou logado no HealphHub
    E abro o gerenciamento de ingressos

  @regressao
  Cenário: Ver a carteira sem saldo
    Então o saldo do gerenciamento de ingressos deve ser "R$ 0,00"
    Quando abro a minha carteira
    Então o saldo da carteira deve ser "R$ 0,00"
    E a carteira não deve ter saques nem movimentações
    E não devo ver as áreas de administrador da carteira
    Quando fecho a carteira

  Cenário: Abrir e recolher o formulário de saque
    Quando abro a minha carteira
    Então o formulário de saque deve estar recolhido
    Quando abro o formulário de saque
    E recolho o formulário de saque
    Então o formulário de saque deve estar recolhido

  @regressao
  Esquema do Cenário: A tela barra o saque inválido sem enviar nada (<caso>)
    Quando abro a minha carteira
    E abro o formulário de saque
    E peço um saque de "<valor>" para a chave PIX "<chave>"
    Então devo ver o erro do saque "<erro>"
    E o pedido de saque não deve ser enviado

    Exemplos:
      | caso                | valor | chave                                | erro                       |
      | sem valor           |       | 00000000-0000-0000-0000-000000000000 | O saque mínimo é R$ 20,00. |
      | abaixo do mínimo    | 19.99 | 00000000-0000-0000-0000-000000000000 | O saque mínimo é R$ 20,00. |
      | sem chave PIX       | 50    |                                      | Informe a chave PIX.       |

  @regressao
  Esquema do Cenário: O servidor recusa o saque (<caso>)
    Quando abro a minha carteira
    E abro o formulário de saque
    E peço um saque de "<valor>" acima do saldo para a chave PIX "<chave>"
    Então devo ver o erro do saque "<erro>"
    E nenhum saque deve ser criado e o saldo deve continuar zerado

    Exemplos:
      | caso               | valor  | chave                                | erro                                                                                  |
      | chave PIX inválida | 999999 | chave-que-nao-e-pix                  | Chave PIX inválida — use CPF, CNPJ, e-mail, telefone (+55...) ou chave aleatória. |
      | telefone sem +55   | 999999 | (11) 98765-4321                      | Chave PIX inválida — use CPF, CNPJ, e-mail, telefone (+55...) ou chave aleatória. |
      | saldo insuficiente | 999999 | 00000000-0000-0000-0000-000000000000 | Saldo insuficiente para este saque.                                                   |
