# language: pt

@logado @perfil
Funcionalidade: Perfil do usuário
  Como profissional da saúde logado
  Quero ver e editar meu perfil
  Para manter minhas informações atualizadas

  Contexto:
    Dado que estou logado no HealphHub
    E abro meu perfil

  @smoke @regressao
  Cenário: Abrir o próprio perfil pelo menu do usuário
    Então devo ver a página do meu perfil

  Esquema do Cenário: Abrir a aba <aba> do perfil
    Quando abro a aba "<aba>" do perfil
    Então devo ver o conteúdo da aba "<aba>" do perfil

    Exemplos:
      | aba            |
      | Amigos         |
      | Fotos          |
      | Eventos        |
      | Livros/Artigos |
      | Sobre          |

  # A bio original é restaurada no final do cenário
  @regressao
  Cenário: Editar a bio do perfil
    Quando abro a edição do perfil
    E altero a minha bio
    E salvo o perfil
    Então a nova bio deve aparecer no perfil
    Quando restauro a bio original
    Então a bio original deve aparecer no perfil

  Cenário: Exigir nome ao salvar o perfil
    Quando abro a edição do perfil
    E apago o nome
    E tento salvar o perfil
    Então devo ver o erro "Nome e email são obrigatórios." na edição do perfil
    E fecho a edição do perfil sem salvar

  Cenário: Recusar CPF inválido ao salvar o perfil
    Quando abro a edição do perfil
    E informo o CPF "111.111.111-11"
    E tento salvar o perfil
    Então devo ver o erro "Informe um CPF válido ou deixe o campo em branco." na edição do perfil
    E fecho a edição do perfil sem salvar

  Esquema do Cenário: Recusar <campo> inválido ao salvar o perfil
    Quando abro a edição do perfil
    E preencho o campo "<campo>" do perfil com "<valor>"
    E tento salvar o perfil
    Então devo ver o erro "<erro>" na edição do perfil
    E fecho a edição do perfil sem salvar

    Exemplos:
      | campo             | valor                           | erro                                               |
      | Telefone          | 123                             | Informe um telefone válido.                        |
      | URL personalizada | ab                              | A URL personalizada deve ter de 3 a 30 caracteres. |
      | URL personalizada | abcdefghijklmnopqrstuvwxyzabcde | A URL personalizada deve ter de 3 a 30 caracteres. |

  Esquema do Cenário: Recusar data de nascimento <descricao> no perfil
    Quando abro a edição do perfil
    E informo a data de nascimento "<descricao>" no perfil
    E tento salvar o perfil
    Então devo ver o erro "<erro>" na edição do perfil
    E fecho a edição do perfil sem salvar

    Exemplos:
      | descricao      | erro                                                 |
      | no futuro      | A data de nascimento não pode ser no futuro.         |
      | menor de idade | É preciso ter 18 anos ou mais para usar o HealphHub. |
