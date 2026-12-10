# language: pt

@logado @relacionamentos
Funcionalidade: Relacionamentos entre profissionais
  Como profissional da saúde logado
  Quero ver o perfil de outras pessoas e me conectar com elas
  Para ampliar minha rede

  # Cada cenário cria a própria pessoa (conta descartável pela API), que age sozinha pelo Node
  # (aceita pedido, publica, muda a privacidade). No fim, amizade/pedido/bloqueio com ela é desfeito
  # e ela apaga a própria conta.
  # Pessoas não têm "Seguir" no HealphHub (só amizade); seguir é de instituições e eventos.

  Contexto:
    Dado que existe outra pessoa no HealphHub
    E que estou logado no HealphHub

  @regressao
  Cenário: Abrir o perfil de outra pessoa
    Quando abro o perfil dessa pessoa
    Então devo ver o nome e a bio dessa pessoa
    E o botão de amizade deve mostrar "Adicionar amigo"

  Esquema do Cenário: Abrir a aba <aba> do perfil de outra pessoa
    Quando abro o perfil dessa pessoa
    E abro a aba "<aba>" do perfil dela
    Então devo ver o conteúdo da aba "<aba>" do perfil dela

    Exemplos:
      | aba            |
      | Amigos         |
      | Fotos          |
      | Eventos        |
      | Livros/Artigos |

  # ---------- Amizade ----------
  @regressao
  Cenário: Enviar pedido de amizade, ser aceito e desfazer a amizade
    Quando abro o perfil dessa pessoa
    E envio um pedido de amizade para ela
    Então o botão de amizade deve mostrar "Convite enviado · Cancelar"
    Quando essa pessoa aceita o meu pedido
    E abro o perfil dessa pessoa
    Então o botão de amizade deve mostrar "Amigos"
    Quando desfaço a amizade com ela
    Então o botão de amizade deve mostrar "Adicionar amigo"

  Cenário: Cancelar um pedido de amizade enviado
    Quando abro o perfil dessa pessoa
    E envio um pedido de amizade para ela
    E cancelo o pedido de amizade
    Então o botão de amizade deve mostrar "Adicionar amigo"

  Cenário: Aceitar um pedido de amizade recebido
    Dado que essa pessoa me enviou um pedido de amizade
    Quando abro o perfil dessa pessoa
    Então o botão de amizade deve mostrar "Aceitar convite"
    Quando aceito o pedido de amizade dela
    Então devo ver o aviso "Vocês agora são amigos!"
    E o botão de amizade deve mostrar "Amigos"
    E devo aparecer na lista de amigos dela

  Cenário: Recusar um pedido de amizade recebido
    Dado que essa pessoa me enviou um pedido de amizade
    Quando abro o perfil dessa pessoa
    E recuso o pedido de amizade dela
    Então o botão de amizade deve mostrar "Adicionar amigo"

  # ---------- Cartão ao passar o mouse ----------
  Cenário: Ver o cartão de uma pessoa ao passar o mouse no nome
    Dado que eu e essa pessoa publicamos com a mesma hashtag
    Quando abro o feed dessa hashtag
    E passo o mouse sobre o nome dela na publicação
    Então devo ver o cartão dela com os botões de amizade e mensagem
    Quando clico no nome dela no cartão
    Então devo ver o nome e a bio dessa pessoa

  # ---------- Privacidade de outra pessoa ----------
  Esquema do Cenário: Perfil <descricao> esconde os dados de quem não é amigo
    Dado que essa pessoa deixou o perfil "<descricao>"
    Quando abro o perfil dessa pessoa
    Então devo ver o aviso de perfil restrito "<aviso>"

    Exemplos:
      | descricao      | aviso                                                              |
      | privado        | Este perfil é privado. Só o próprio usuário pode ver essas informações. |
      | só para amigos | Este perfil só é visível para amigos.                              |

  Cenário: Perfil só para amigos aparece completo para um amigo
    Dado que essa pessoa deixou o perfil "só para amigos"
    E que já sou amigo dessa pessoa
    Quando abro o perfil dessa pessoa
    Então devo ver o nome e a bio dessa pessoa

  # ---------- Denunciar e bloquear ----------
  Cenário: Denunciar o perfil de outra pessoa
    Quando abro o perfil dessa pessoa
    E denuncio o perfil dela como "Perfil falso ou se passando por outra pessoa"
    Então devo ver o protocolo da denúncia

  Cenário: Bloquear outra pessoa
    Quando abro o perfil dessa pessoa
    E bloqueio essa pessoa
    Então devo ver o aviso de que ela foi bloqueada
    E ela deve estar na minha lista de bloqueados
