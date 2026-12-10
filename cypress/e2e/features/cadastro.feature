# language: pt

@cadastro
Funcionalidade: Cadastro de usuário
  Como profissional da saúde
  Quero criar minha conta no HealphHub
  Para participar da comunidade

  # Os testes validam o assistente de cadastro até a última etapa,
  # sem enviar o formulário — nenhuma conta é criada em produção.

  Contexto:
    Dado que acesso o HealphHub
    E clico em "Criar conta"

  @smoke @regressao
  Cenário: Abrir o assistente de cadastro
    Então devo ver o formulário de cadastro na etapa 1 "Conta"

  Esquema do Cenário: Validar etapa Conta - <caso>
    Quando preencho a etapa Conta com nome "<nome>", email "<email>", senha "<senha>" e confirmação "<confirmacao>"
    E clico em avançar
    Então devo ver a mensagem de erro "<mensagem>"
    E devo permanecer na etapa 1 "Conta"

    Exemplos:
      | caso                 | nome          | email                | senha     | confirmacao | mensagem                                  |
      | nome vazio           |               | teste@exemplo.com    | Senha@123 | Senha@123   | Preencha nome e email.                    |
      | email vazio          | Usuário Teste |                      | Senha@123 | Senha@123   | Preencha nome e email.                    |
      | email inválido       | Usuário Teste | abc                  | Senha@123 | Senha@123   | Digite um email válido.                   |
      | senha vazia          | Usuário Teste | teste@exemplo.com    |           |             | Preencha a senha.                         |
      | senha curta          | Usuário Teste | teste@exemplo.com    | 12345     | 12345       | A senha deve ter ao menos 6 caracteres.   |
      | senhas diferentes    | Usuário Teste | teste@exemplo.com    | Senha@123 | Senha@321   | As senhas não coincidem.                  |

  Cenário: Avançar para a etapa Dados pessoais
    Quando preencho a etapa Conta com dados válidos
    E clico em avançar
    Então devo estar na etapa 2 "Dados pessoais"

  Cenário: Voltar da etapa Dados pessoais para Conta
    Dado que estou na etapa 2 "Dados pessoais"
    Quando clico em voltar
    Então devo estar na etapa 1 "Conta"

  Esquema do Cenário: Validar etapa Dados pessoais - <caso>
    Dado que estou na etapa 2 "Dados pessoais"
    Quando preencho a etapa Dados pessoais com telefone "<telefone>", nascimento "<nascimento>", cidade "<cidade>" e CPF "<cpf>"
    E clico em avançar
    Então devo ver a mensagem de erro "<mensagem>"
    E devo permanecer na etapa 2 "Dados pessoais"

    Exemplos:
      | caso                | telefone    | nascimento     | cidade    | cpf            | mensagem                                                          |
      | telefone vazio      |             | maior de idade | São Paulo | válido         | Informe seu telefone com DDI.                                     |
      | telefone inválido   | 1234        | maior de idade | São Paulo | válido         | Informe um telefone válido.                                       |
      | nascimento vazio    | 11987654321 | vazia          | São Paulo | válido         | Informe sua data de nascimento.                                   |
      | nascimento futuro   | 11987654321 | no futuro      | São Paulo | válido         | A data de nascimento não pode ser no futuro.                      |
      | menor de idade      | 11987654321 | menor de idade | São Paulo | válido         | É preciso ter 18 anos ou mais para criar uma conta no HealphHub. |
      | cidade vazia        | 11987654321 | maior de idade |           | válido         | Informe sua cidade.                                               |
      | CPF vazio           | 11987654321 | maior de idade | São Paulo | vazio          | Informe um CPF válido.                                            |
      | CPF inválido        | 11987654321 | maior de idade | São Paulo | 123.456.789-00 | Informe um CPF válido.                                            |
      | CPF repetido        | 11987654321 | maior de idade | São Paulo | 111.111.111-11 | Informe um CPF válido.                                            |

  Cenário: Aplicar máscaras de telefone e CPF
    Dado que estou na etapa 2 "Dados pessoais"
    Quando digito o telefone "11987654321"
    E digito o CPF "52998224725"
    Então o telefone deve ser exibido como "(11) 98765-4321"
    E o CPF deve ser exibido como "529.982.247-25"

  Cenário: Avançar para a etapa Profissional
    Dado que estou na etapa 2 "Dados pessoais"
    Quando preencho a etapa Dados pessoais com dados válidos
    E clico em avançar
    Então devo estar na etapa 3 "Profissional"

  Cenário: Exigir profissão na etapa Profissional
    Dado que estou na etapa 3 "Profissional"
    Quando clico em avançar
    Então devo ver a mensagem de erro "Selecione sua profissão."
    E devo permanecer na etapa 3 "Profissional"

  Cenário: Número de registro aceita apenas números
    Dado que estou na etapa 3 "Profissional"
    Quando informo o número de registro "12AB-34"
    Então o número de registro deve ser exibido como "1234"

  Cenário: Percorrer as etapas opcionais até Fotos
    Dado que estou na etapa 3 "Profissional"
    Quando seleciono uma profissão
    E clico em avançar
    Então devo estar na etapa 4 "Formação"
    Quando clico em avançar
    Então devo estar na etapa 5 "Competências"
    Quando adiciono a competência "Urgência e Emergência"
    Então a competência "Urgência e Emergência" deve ser exibida
    Quando clico em avançar
    Então devo estar na etapa 6 "Fotos"

  @smoke @regressao
  Cenário: Exigir aceite dos Termos para criar a conta
    Dado que estou na etapa 6 "Fotos"
    Então o botão "Criar conta" deve estar desabilitado
    Quando aceito os Termos de Uso e a Política de Privacidade
    Então o botão "Criar conta" deve estar habilitado
