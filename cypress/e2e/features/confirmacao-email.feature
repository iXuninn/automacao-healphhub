# language: pt

@conta @confirmacao-email
Funcionalidade: Confirmação de email
  Como profissional da saúde com conta nova
  Quero confirmar meu email pelas configurações
  Para manter minha conta segura

  # Usa uma conta descartável criada pela API (a conta de teste já tem o email confirmado).
  # Só roda no ambiente local. Sem SMTP configurado, nenhum email sai de verdade.

  Contexto:
    Dado que estou logado com uma conta nova sem email confirmado
    E abro as configurações

  Cenário: Conta nova vê o aviso de email não confirmado
    Então devo ver o aviso de email não confirmado

  Cenário: Reenviar o código de confirmação
    Quando peço para reenviar o código de confirmação
    Então devo ver que o código foi enviado

  Cenário: Recusar código de confirmação inválido
    Quando peço para reenviar o código de confirmação
    E confirmo o email com o código "000000"
    Então devo ver o erro "Código inválido ou expirado." na confirmação de email

  Cenário: Exigir o código para confirmar o email
    Quando confirmo o email sem informar o código
    Então devo ver o erro "Digite o código recebido por e-mail." na confirmação de email
    E o código não deve ser enviado para confirmação
