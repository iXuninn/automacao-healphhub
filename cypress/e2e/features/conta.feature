# language: pt

@conta
Funcionalidade: Conta real - cadastro e login
  Como profissional da saúde
  Quero criar minha conta e entrar com ela
  Para usar o HealphHub

  # Estes cenários CRIAM contas de verdade e usam a API real (sem mock).
  # Rode apenas contra o ambiente local (http://localhost:4000), nunca contra produção.
  # A verificação em duas etapas é obrigatória: o teste lê a chave exibida na tela e
  # gera o código do autenticador, como o Google Authenticator faria.

  Contexto:
    Dado que acesso o HealphHub

  Cenário: Criar conta com dados aleatórios
    E clico em "Criar conta"
    Quando preencho o cadastro completo com dados aleatórios
    E envio o cadastro
    Então devo estar na etapa 7 "Verificação"
    Quando confirmo a verificação em duas etapas com o código do autenticador
    Então devo estar logado no HealphHub com a conta criada

  Cenário: Login com a conta criada
    Dado que existe uma conta criada
    Quando informo o email e a senha da conta criada
    E clico em entrar
    Então devo ver a tela de verificação em duas etapas
    Quando confirmo o código do autenticador no login
    Então devo estar logado no HealphHub com a conta criada
