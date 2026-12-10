# language: pt

@logado @configuracoes
Funcionalidade: Configurações e privacidade
  Como profissional da saúde logado
  Quero acessar as configurações da minha conta
  Para controlar segurança, privacidade e idioma

  # A senha da conta nunca é trocada e a conta nunca é excluída (só as validações da tela; a
  # exclusão ainda é bloqueada na rede). A visibilidade do perfil é devolvida ao valor original.

  Contexto:
    Dado que estou logado no HealphHub
    E abro as configurações

  @smoke @regressao
  Cenário: Abrir as configurações pelo menu do usuário
    Então devo ver as configurações gerais da minha conta

  Esquema do Cenário: Abrir a seção <secao>
    Quando abro a seção "<secao>"
    Então devo ver a seção "<secao>"

    Exemplos:
      | secao                 |
      | Segurança e login     |
      | Privacidade           |
      | Idioma                |
      | Tela e Acessibilidade |
      | Geral                 |

  Cenário: Mostrar o status da verificação em duas etapas
    Quando abro a seção "Segurança e login"
    Então devo ver o status da verificação em duas etapas

  Cenário: Exigir senha atual e nova senha para alterar a senha
    Quando abro a seção "Segurança e login"
    E abro a alteração de senha
    E preencho a senha atual "", a nova senha "" e a confirmação ""
    E clico em salvar nova senha
    Então devo ver o erro "Informe a senha atual e a nova senha." na alteração de senha

  Cenário: Recusar confirmação de senha diferente da nova senha
    Quando abro a seção "Segurança e login"
    E abro a alteração de senha
    E preencho a senha atual "SenhaQualquer@1", a nova senha "NovaSenha@123" e a confirmação "OutraSenha@456"
    E clico em salvar nova senha
    Então devo ver o erro "A confirmação não confere com a nova senha." na alteração de senha

  Cenário: Recusar senha atual incorreta
    Quando abro a seção "Segurança e login"
    E abro a alteração de senha
    E preencho a senha atual "SenhaErrada@123", a nova senha "NovaSenha@123" e a confirmação "NovaSenha@123"
    E clico em salvar nova senha
    Então devo ver o erro "Senha atual incorreta." na alteração de senha

  Cenário: Recusar nova senha com menos de 6 caracteres
    Quando abro a seção "Segurança e login"
    E abro a alteração de senha
    E preencho a senha atual "SenhaErrada@123", a nova senha "12345" e a confirmação "12345"
    E clico em salvar nova senha
    Então devo ver o erro "A nova senha deve ter pelo menos 6 caracteres." na alteração de senha

  @regressao
  Cenário: Mudar a visibilidade do perfil
    Quando abro a seção "Privacidade"
    E mudo a visibilidade do perfil para "Só amigos"
    E reabro as configurações
    E abro a seção "Privacidade"
    Então a visibilidade do perfil deve ser "Só amigos"

  Cenário: Exigir a senha para excluir a conta
    Quando abro a seção "Privacidade"
    E abro a exclusão de conta
    E preencho a senha "" e a confirmação "EXCLUIR" para excluir a conta
    E clico em excluir definitivamente
    Então devo ver o erro "Digite sua senha para excluir a conta." na exclusão de conta

  Cenário: Exigir a palavra EXCLUIR para excluir a conta
    Quando abro a seção "Privacidade"
    E abro a exclusão de conta
    E preencho a senha "SenhaErrada@123" e a confirmação "APAGAR" para excluir a conta
    E clico em excluir definitivamente
    Então devo ver o erro "Digite EXCLUIR (em letras maiúsculas) para confirmar." na exclusão de conta

  Cenário: Mostrar o idioma da conta
    Quando abro a seção "Idioma"
    Então o idioma selecionado deve ser "pt"

  # O idioma da conta volta ao original no fim (também pela API, se o cenário falhar)
  @regressao
  Esquema do Cenário: Mudar o idioma da conta para <idioma> e voltar
    Quando abro a seção "Idioma"
    E mudo o idioma da conta para "<valor>"
    Então o título da seção de idioma deve ser "<titulo>"
    Quando mudo o idioma da conta para "pt"
    Então o título da seção de idioma deve ser "Idioma e Região"

    Exemplos:
      | idioma   | valor | titulo            |
      | inglês   | en    | Language & Region |
      | espanhol | es    | Idioma y región   |

  Cenário: Ligar e desligar as sugestões do Plus
    Quando abro a seção "Privacidade"
    E alterno as sugestões do Plus
    Então devo ver o aviso "Preferência atualizada."
    E as sugestões do Plus devem ficar invertidas
    Quando reabro as configurações
    E abro a seção "Privacidade"
    Então as sugestões do Plus devem ficar invertidas
    Quando alterno as sugestões do Plus de novo
    Então as sugestões do Plus devem voltar ao estado inicial

  # O arquivo baixado tem dados pessoais: é conferido e apagado em seguida
  Cenário: Exportar meus dados
    Quando abro a seção "Privacidade"
    E exporto meus dados
    Então devo receber o arquivo com os dados da minha conta

  Esquema do Cenário: Mudar o tamanho da fonte para <tamanho>
    Quando abro a seção "Tela e Acessibilidade"
    E escolho o tamanho de fonte "<tamanho>"
    Então o tamanho de fonte "<tamanho>" deve estar aplicado

    Exemplos:
      | tamanho |
      | Grande  |
      | Pequeno |
      | Médio   |

  # Hoje o modo daltônico só confirma a escolha (ainda não muda as cores)
  Cenário: Escolher um modo de daltonismo
    Quando abro a seção "Tela e Acessibilidade"
    E escolho o modo de daltonismo "Protanopia"
    Então devo ver o alerta "Modo de daltonismo alterado para: Protanopia"

  Cenário: Mostrar as opções de visibilidade do perfil
    Quando abro a seção "Privacidade"
    Então devo ver as opções de visibilidade do perfil:
      | Todos      |
      | Só amigos  |
      | Privado    |
