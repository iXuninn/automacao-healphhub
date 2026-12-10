# language: pt

@login
Funcionalidade: Login
  Como profissional da saúde
  Quero acessar minha conta no HealphHub
  Para utilizar a rede

  # Os cenários @mock simulam as respostas da API de login (cy.intercept),
  # validando o comportamento da tela sem autenticar no ambiente de produção.

  Contexto:
    Dado que acesso o HealphHub

  @smoke @regressao
  Cenário: Exibir a tela de login
    Então devo ver a tela de login com todos os elementos

  Esquema do Cenário: Validar campos obrigatórios do login - <caso>
    Quando informo o email "<email>" e a senha "<senha>"
    E clico em entrar
    Então devo ver a mensagem de erro "Por favor, insira email e senha."

    Exemplos:
      | caso            | email                     | senha    |
      | email vazio     |                           | Senha123 |
      | senha vazia     | usuario.teste@exemplo.com |          |
      | ambos vazios    |                           |          |

  Cenário: Mostrar e ocultar a senha
    Quando informo a senha "Senha123"
    E clico no ícone de visualizar senha
    Então a senha deve ficar visível
    Quando clico no ícone de visualizar senha
    Então a senha deve ficar oculta

  @mock
  Cenário: Login com credenciais inválidas
    Dado que a API de login responde com erro "Email ou senha inválidos."
    Quando informo o email "usuario.teste@exemplo.com" e a senha "SenhaErrada"
    E clico em entrar
    Então a requisição de login deve ser enviada com o email "usuario.teste@exemplo.com"
    E devo ver a mensagem de erro "Email ou senha inválidos."

  @mock
  Cenário: Login que exige verificação em duas etapas
    Dado que a API de login exige verificação em duas etapas
    Quando informo o email "usuario.teste@exemplo.com" e a senha "Senha123"
    E clico em entrar
    Então devo ver a tela de verificação em duas etapas

  @mock
  Cenário: Confirmar 2FA sem informar o código
    Dado que estou na tela de verificação em duas etapas
    Quando confirmo o código "" no 2FA
    Então devo ver a mensagem de erro "Informe o código de 6 dígitos."

  @mock
  Cenário: Confirmar 2FA com código inválido
    Dado que estou na tela de verificação em duas etapas
    E que a API de verificação do 2FA responde com erro "Código inválido."
    Quando confirmo o código "123456" no 2FA
    Então devo ver a mensagem de erro "Código inválido."

  @mock
  Cenário: Voltar ao login a partir do 2FA
    Dado que estou na tela de verificação em duas etapas
    Quando clico em voltar ao login
    Então devo ver a tela de login com todos os elementos
