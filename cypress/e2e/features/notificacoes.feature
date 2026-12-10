# language: pt
@logado @notificacoes
Funcionalidade: Notificações
  Como usuário logado
  Quero ver e gerenciar minhas notificações
  Para acompanhar o que acontece com a minha conta

  Contexto:
    Dado que estou logado no HealphHub

  @regressao
  Cenário: Abrir o painel de notificações
    Quando abro as notificações
    Então a aba "Novas" das notificações deve estar selecionada

  Cenário: Alternar entre notificações novas e lidas
    Quando abro as notificações
    E abro a aba "Lidas" das notificações
    Então a aba "Lidas" das notificações deve estar selecionada
    Quando abro a aba "Novas" das notificações
    Então a aba "Novas" das notificações deve estar selecionada

  Cenário: Receber um pedido de amizade e ver o contador
    Dado que uma pessoa nova me enviou um pedido de amizade
    Então devo ver o contador de notificações novas
    Quando abro as notificações
    Então devo ver a notificação do pedido de amizade dessa pessoa

  Cenário: Clicar na notificação marca como lida e abre o perfil
    Dado que uma pessoa nova me enviou um pedido de amizade
    Quando abro as notificações
    E clico na notificação dessa pessoa
    Então devo ver o perfil público da pessoa que pediu amizade
    Quando abro as notificações
    Então não devo ver a notificação dessa pessoa
    Quando abro a aba "Lidas" das notificações
    Então devo ver a notificação do pedido de amizade dessa pessoa

  Cenário: Recusar um pedido de amizade pela notificação
    Dado que uma pessoa nova me enviou um pedido de amizade
    Quando abro as notificações
    E recuso o pedido de amizade pela notificação
    Então não devo ver a notificação dessa pessoa
    Quando abro a aba "Lidas" das notificações
    Então devo ver a notificação do pedido de amizade dessa pessoa

  Cenário: Limpar todas as notificações
    Dado que uma pessoa nova me enviou um pedido de amizade
    Quando abro as notificações
    E limpo todas as notificações
    E confirmo a exclusão
    Então devo ver o aviso "Notificações limpas."
    E a lista de notificações deve mostrar "Nenhuma notificação nova."
