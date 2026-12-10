# language: pt

@cookies
Funcionalidade: Consentimento de cookies
  Como visitante do HealphHub
  Quero decidir sobre o uso de cookies
  Para que a plataforma respeite minha privacidade (LGPD)

  Contexto:
    Dado que acesso o HealphHub sem ter decidido sobre os cookies

  @smoke @regressao
  Cenário: Exibir o banner de cookies no primeiro acesso
    Então devo ver o banner de consentimento de cookies

  Cenário: Aceitar todos os cookies
    Quando aceito os cookies
    Então o banner de cookies deve ser fechado
    E minha escolha "accepted" deve ser salva no navegador

  Cenário: Recusar cookies não essenciais
    Quando recuso os cookies não essenciais
    Então o banner de cookies deve ser fechado
    E minha escolha "essential_only" deve ser salva no navegador

  Cenário: Bloquear a criação de conta sem decisão sobre cookies
    Quando clico em "Criar conta"
    Então devo ver a mensagem de erro "Aceite ou recuse os cookies para continuar."
    E o formulário de cadastro não deve ser aberto

  Esquema do Cenário: Bloquear login social com <provedor> sem decisão sobre cookies
    Quando clico em continuar com "<provedor>"
    Então devo ver a mensagem de erro "Aceite ou recuse os cookies para continuar."
    E devo ver o banner de consentimento de cookies

    Exemplos:
      | provedor |
      | Google   |
      | LinkedIn |
