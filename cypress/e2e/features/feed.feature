# language: pt

@logado @feed
Funcionalidade: Feed de publicações
  Como profissional da saúde logado
  Quero publicar e interagir no feed
  Para compartilhar conhecimento com meus colegas

  # As publicações criadas aqui começam com "[Automação]" e são apagadas ao final de cada cenário.

  Contexto:
    Dado que estou logado no HealphHub

  @smoke @regressao
  Cenário: Publicar um texto no feed
    Quando escrevo uma publicação
    E publico
    Então devo ver o aviso "Publicação criada!"
    E a publicação deve aparecer no feed com o texto escrito
    E o campo de publicação deve ficar vazio

  Cenário: Impedir publicação sem conteúdo
    Quando clico em publicar sem escrever nada
    Então devo ver o aviso "Escreva algo ou anexe um arquivo para publicar."

  Cenário: Editar a própria publicação
    Dado que tenho uma publicação minha no feed
    Quando edito a publicação com um novo texto
    Então devo ver o aviso "Publicação editada."
    E a publicação deve mostrar o novo texto

  Cenário: Curtir e remover a curtida de uma publicação
    Dado que tenho uma publicação minha no feed
    Quando curto a publicação
    Então a publicação deve ficar curtida
    Quando removo a curtida da publicação
    Então a publicação não deve ficar curtida

  @regressao
  Cenário: Comentar e excluir o comentário de uma publicação
    Dado que tenho uma publicação minha no feed
    Quando comento a publicação
    Então o comentário deve aparecer na publicação
    E o contador de comentários deve mostrar 1
    Quando escolho excluir o comentário
    E confirmo a exclusão
    Então o comentário não deve mais aparecer
    E o contador de comentários deve mostrar 0

  Cenário: Excluir a própria publicação
    Dado que tenho uma publicação minha no feed
    Quando escolho excluir a publicação
    E confirmo a exclusão
    Então a publicação não deve mais aparecer no feed
