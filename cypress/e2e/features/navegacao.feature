# language: pt

@logado @navegacao
Funcionalidade: Navegação na área logada
  Como profissional da saúde logado
  Quero navegar pelas áreas do HealphHub
  Para encontrar as funções que preciso

  # Usa a conta de teste do cypress.env.json. O login é feito uma vez e reaproveitado (cy.session).

  Contexto:
    Dado que estou logado no HealphHub

  @smoke @regressao
  Cenário: Exibir o menu do usuário com nome e email
    Quando abro o menu do usuário
    Então devo ver meu nome e email no menu do usuário

  Esquema do Cenário: Navegar para a aba <aba>
    Quando acesso a aba "<aba>"
    Então devo ver a tela "<aba>"

    Exemplos:
      | aba          |
      | Comunidades  |
      | Instituições |
      | Vagas        |
      | Eventos      |
      | Biblioteca   |

  Cenário: Voltar para o feed pela aba Início
    Dado acesso a aba "Eventos"
    Quando acesso a aba "Início"
    Então devo ver a tela "Início"

  Cenário: Alternar entre tema claro e escuro
    Quando alterno o tema
    Então o tema deve ficar "escuro"
    Quando alterno o tema
    Então o tema deve ficar "claro"

  @sair @regressao
  Cenário: Sair da conta
    Quando abro o menu do usuário
    E escolho "Sair" no menu do usuário
    Então devo voltar para a tela de login
