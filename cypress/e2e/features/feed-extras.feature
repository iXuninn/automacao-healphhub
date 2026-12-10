# language: pt

@logado @feed
Funcionalidade: Feed de publicações (recursos extras)
  Como profissional da saúde logado
  Quero usar os recursos do feed além do texto simples
  Para publicar mídia, reagir, conversar e compartilhar conteúdo

  # As publicações criadas aqui começam com "[Automação]" e são apagadas ao final de cada cenário.

  Contexto:
    Dado que estou logado no HealphHub

  # ---------- Publicar ----------
  @regressao
  Cenário: Publicar com imagem
    Quando escrevo uma publicação
    E anexo uma imagem à publicação
    E publico conferindo o envio
    Então devo ver o aviso "Publicação criada!"
    E a publicação deve aparecer no feed com a imagem

  Cenário: Remover a imagem antes de publicar
    Quando escrevo uma publicação
    E anexo uma imagem à publicação
    E removo a imagem anexada
    E publico conferindo o envio
    Então a publicação deve ser enviada sem imagem
    E a publicação deve aparecer no feed com o texto escrito

  Cenário: Publicar só para as conexões
    Quando escrevo uma publicação
    E escolho publicar para "Conexões"
    E publico conferindo o envio
    Então a publicação deve ser criada com a visibilidade "connections"
    E a publicação deve aparecer no feed com o texto escrito

  Cenário: Limitar a publicação a 3000 caracteres
    Quando colo um texto com mais de 3000 caracteres
    Então o campo de publicação deve aceitar no máximo 3000 caracteres

  # ---------- Editar ----------
  Cenário: Cancelar a edição de uma publicação
    Dado que tenho uma publicação minha no feed
    Quando começo a editar a publicação e cancelo
    Então a publicação deve continuar com o texto original

  # ---------- Reações ----------
  Esquema do Cenário: Reagir com "<reacao>"
    Dado que tenho uma publicação minha no feed
    Quando reajo à publicação com "<reacao>"
    Então a publicação deve mostrar a reação "<reacao>" com "<emoji>"

    Exemplos:
      | reacao | emoji |
      | Amei   | ❤️    |
      | Risos  | 😆    |
      | Feliz  | 😊    |
      | Triste | 😢    |
      | Raiva  | 😡    |
      | Uau    | 😮    |

  Cenário: Trocar de reação
    Dado que tenho uma publicação minha no feed
    Quando reajo à publicação com "Amei"
    E reajo à publicação com "Uau"
    Então a publicação deve mostrar a reação "Uau" com "😮"

  # ---------- Comentários ----------
  Cenário: Responder a um comentário
    Dado que tenho uma publicação minha no feed
    Quando comento a publicação
    E respondo ao comentário
    Então a resposta deve aparecer abaixo do comentário
    E o contador de comentários deve mostrar 2

  Cenário: Não enviar comentário vazio
    Dado que tenho uma publicação minha no feed
    Quando tento enviar um comentário vazio
    Então nenhum comentário deve ser enviado

  Cenário: Desativar e reativar os comentários
    Dado que tenho uma publicação minha no feed
    Quando desativo os comentários da publicação
    Então devo ver o aviso "Comentários desativados."
    E a publicação não deve aceitar comentários
    Quando reativo os comentários da publicação
    Então devo ver o aviso "Comentários ativados."
    E a publicação deve aceitar comentários

  # ---------- Compartilhar e descobrir ----------
  Cenário: Compartilhar uma publicação no feed
    Dado que tenho uma publicação minha no feed
    Quando compartilho a publicação no feed
    Então o compartilhamento deve aparecer no feed com o conteúdo original

  Cenário: Abrir o feed de uma hashtag
    Dado que tenho uma publicação minha com uma hashtag única
    Quando clico na hashtag da publicação
    Então devo ver o feed da hashtag com a publicação
    Quando volto ao feed
    Então o feed "Para você" deve estar selecionado

  Cenário: Alternar entre "Para você" e "Seguindo" e lembrar a escolha
    Quando escolho o feed "Seguindo"
    Então o feed "Seguindo" deve estar selecionado
    Quando recarrego a página do feed
    Então o feed "Seguindo" deve estar selecionado
    Quando escolho o feed "Para você"
    Então o feed "Para você" deve estar selecionado
