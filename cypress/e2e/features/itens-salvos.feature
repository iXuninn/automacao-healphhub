# language: pt
@logado @feed @itens-salvos
Funcionalidade: Itens salvos
  Como usuário logado
  Quero salvar publicações para ver depois
  Para encontrá-las rapidamente na tela de itens salvos

  Contexto:
    Dado que estou logado no HealphHub
    E que tenho uma publicação minha no feed

  @regressao
  Cenário: Salvar uma publicação e vê-la nos itens salvos
    Quando salvo a publicação
    Então a publicação deve ficar marcada como salva
    Quando abro meus itens salvos
    Então devo ver a publicação nos itens salvos

  Cenário: Remover a publicação dos salvos pelo feed
    Quando salvo a publicação
    E removo a publicação dos salvos pelo feed
    Então a publicação não deve ficar marcada como salva
    Quando abro meus itens salvos
    Então não devo ver a publicação nos itens salvos

  # Comportamento atual do HealphHub: o card continua na lista (desmarcado) até a tela ser
  # reaberta. Possível bug: saved-items.js redesenha a lista com o cache antigo.
  Cenário: Remover a publicação na tela de itens salvos
    Quando salvo a publicação
    E abro meus itens salvos
    E removo a publicação dos salvos na tela de itens salvos
    Então a publicação deve aparecer desmarcada nos itens salvos
    Quando abro meus itens salvos
    Então não devo ver a publicação nos itens salvos

  Cenário: Filtrar os itens salvos por tipo
    Quando salvo a publicação
    E abro meus itens salvos
    E abro a aba "Publicações" dos itens salvos
    Então devo ver a publicação nos itens salvos
    Quando abro a aba "Eventos" dos itens salvos
    Então não devo ver a publicação nos itens salvos
    Quando abro a aba "Todos" dos itens salvos
    Então devo ver a publicação nos itens salvos
