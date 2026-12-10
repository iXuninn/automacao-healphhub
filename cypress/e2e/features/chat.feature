# language: pt

@logado @chat
Funcionalidade: Chat (mensagens)
  Como profissional da saúde logado
  Quero conversar com meus amigos, sozinho ou em grupo
  Para trocar mensagens dentro do HealphHub

  # As outras pessoas são contas descartáveis criadas pela API, que agem sozinhas pelo Node
  # (respondem, recebem, criam grupo). No fim de cada cenário elas apagam a própria conta (as
  # conversas 1:1 somem junto) e a conta de teste sai e apaga todo grupo "[Automação]...".
  # Só é possível começar conversa com amigos. Fotos, arquivos e áudio dependem do armazenamento
  # S3, que não existe no ambiente local; "digitando..." precisa de um segundo navegador conectado.

  Contexto:
    Dado que estou logado no HealphHub

  @regressao
  Cenário: Abrir e fechar a caixa de mensagens
    Quando abro a caixa de mensagens
    Então devo ver as abas de Conversas e Contatos
    Quando fecho a caixa de mensagens
    Então a caixa de mensagens deve estar fechada

  Cenário: Ver um amigo nos contatos do chat
    Dado que tenho um amigo no HealphHub
    Quando abro a caixa de mensagens
    E abro a aba "Contatos" do chat
    Então devo ver esse amigo nos contatos

  @regressao
  Cenário: Mandar mensagem para um amigo pelo perfil dele
    Dado que tenho um amigo no HealphHub
    Quando abro o perfil dessa pessoa
    E clico em "Mensagem" no perfil dela
    Então a conversa com essa pessoa deve abrir
    Quando envio a mensagem "[Automação] Olá! Tudo bem?"
    Então devo ver a mensagem "[Automação] Olá! Tudo bem?" na conversa
    E essa pessoa deve receber a mensagem "[Automação] Olá! Tudo bem?"

  Cenário: Não é possível começar conversa com quem não é amigo
    Dado que existe outra pessoa no HealphHub
    Quando abro o perfil dessa pessoa
    E clico em "Mensagem" no perfil dela
    Então devo ver o aviso "Vocês precisam ser amigos para começar uma conversa." no chat

  @regressao
  Cenário: Receber a resposta de um amigo sem recarregar a página
    Dado que tenho um amigo no HealphHub
    Quando abro a caixa de mensagens
    E abro a conversa com esse amigo pelos contatos
    E envio a mensagem "[Automação] Oi, está por aí?"
    E essa pessoa me responde "[Automação] Estou sim!"
    Então devo ver a mensagem "[Automação] Estou sim!" na conversa

  Cenário: Ver a mensagem recebida na lista de conversas
    Dado que tenho um amigo no HealphHub
    E que essa pessoa me enviou a mensagem "[Automação] Mensagem nova para você"
    Quando abro a caixa de mensagens
    Então devo ver a conversa com essa pessoa com a prévia "[Automação] Mensagem nova para você"
    Quando abro a conversa com essa pessoa na lista
    Então devo ver a mensagem "[Automação] Mensagem nova para você" na conversa

  Cenário: Aviso de mensagens não lidas
    Dado que tenho um amigo no HealphHub
    E que essa pessoa me enviou a mensagem "[Automação] Você tem uma mensagem"
    Quando recarrego a área logada
    Então devo ver o contador de mensagens não lidas
    Quando abro a caixa de mensagens
    Então o total de mensagens não lidas deve diminuir

  Cenário: Editar uma mensagem enviada
    Dado que tenho um amigo no HealphHub
    E que abri a conversa com esse amigo
    E que enviei a mensagem "[Automação] Mensagem com erro"
    Quando edito a mensagem "[Automação] Mensagem com erro" para "[Automação] Mensagem corrigida"
    Então devo ver a mensagem "[Automação] Mensagem corrigida" marcada como editada
    E essa pessoa deve receber a mensagem "[Automação] Mensagem corrigida"

  Cenário: Apagar uma mensagem enviada
    Dado que tenho um amigo no HealphHub
    E que abri a conversa com esse amigo
    E que enviei a mensagem "[Automação] Mensagem para apagar"
    Quando apago a mensagem "[Automação] Mensagem para apagar"
    Então devo ver "Mensagem apagada" no lugar da mensagem "[Automação] Mensagem para apagar"
    E essa pessoa deve ver a mensagem como apagada

  Cenário: Responder citando a mensagem de um amigo
    Dado que tenho um amigo no HealphHub
    E que essa pessoa me enviou a mensagem "[Automação] Qual o horário do plantão?"
    E que abri a conversa com esse amigo
    Quando respondo a mensagem "[Automação] Qual o horário do plantão?"
    Então devo ver a barra de resposta citando essa pessoa
    Quando envio a mensagem "[Automação] Começa às 19h."
    Então a mensagem "[Automação] Começa às 19h." deve citar a mensagem dessa pessoa
    E essa pessoa deve receber a resposta "[Automação] Começa às 19h." citando a mensagem dela

  Cenário: Reagir a uma mensagem e tirar a reação
    Dado que tenho um amigo no HealphHub
    E que essa pessoa me enviou a mensagem "[Automação] Plantão confirmado!"
    E que abri a conversa com esse amigo
    Quando reajo com "👍" à mensagem "[Automação] Plantão confirmado!"
    Então a mensagem "[Automação] Plantão confirmado!" deve mostrar a reação "👍 1"
    Quando tiro a minha reação da mensagem "[Automação] Plantão confirmado!"
    Então a mensagem "[Automação] Plantão confirmado!" não deve ter reações

  # Conversa que já tem mensagens (numa conversa nova e vazia o sino não muda: bug B-05)
  Cenário: Silenciar e reativar uma conversa
    Dado que tenho um amigo no HealphHub
    E que essa pessoa me enviou a mensagem "[Automação] Vamos combinar o plantão"
    Quando abro a caixa de mensagens
    E abro a conversa com essa pessoa na lista
    Quando silencio a conversa "Por 8 horas"
    Então devo ver o aviso "Conversa silenciada."
    E o sino da conversa deve aparecer silenciado
    Quando reativo o som da conversa
    Então devo ver o aviso "Som reativado."
    E o sino da conversa deve aparecer normal

  # ---------- Grupos ----------
  @regressao
  Cenário: Criar um grupo com um amigo
    Dado que tenho um amigo no HealphHub
    Quando abro a caixa de mensagens
    E crio o grupo "[Automação] Grupo de plantão" com esse amigo
    Então o grupo "[Automação] Grupo de plantão" deve abrir com 2 participantes
    E devo ver o aviso do grupo "Você criou o grupo \"[Automação] Grupo de plantão\""
    Quando envio a mensagem "[Automação] Bem-vindos ao grupo!"
    Então devo ver a mensagem "[Automação] Bem-vindos ao grupo!" na conversa
    E essa pessoa deve receber a mensagem "[Automação] Bem-vindos ao grupo!"

  Cenário: Mudar o nome e a descrição do grupo
    Dado que tenho um amigo no HealphHub
    E que criei o grupo "[Automação] Grupo antigo" com esse amigo
    Quando abro as informações do grupo
    E mudo o nome do grupo para "[Automação] Grupo renomeado" e a descrição para "Grupo criado pelos testes automatizados."
    Então devo ver o aviso "Alterações salvas."
    E as informações do grupo devem mostrar o nome "[Automação] Grupo renomeado" e a descrição "Grupo criado pelos testes automatizados."
    Quando volto para a conversa do grupo
    Então devo ver o aviso do grupo "Você mudou o nome do grupo para \"[Automação] Grupo renomeado\""

  Cenário: Adicionar e remover participantes do grupo
    Dado que tenho um amigo no HealphHub
    E que tenho um segundo amigo no HealphHub
    E que criei o grupo "[Automação] Grupo da equipe" com esse amigo
    Quando abro as informações do grupo
    Então devo aparecer como dono do grupo
    Quando adiciono o segundo amigo ao grupo
    Então o segundo amigo deve aparecer entre os participantes
    Quando removo o segundo amigo do grupo
    Então o segundo amigo não deve aparecer entre os participantes
    Quando volto para a conversa do grupo
    Então devo ver o aviso do grupo de que adicionei e removi o segundo amigo

  Cenário: Copiar e redefinir o link de convite do grupo
    Dado que tenho um amigo no HealphHub
    E que criei o grupo "[Automação] Grupo com convite" com esse amigo
    Quando abro as informações do grupo
    E copio o link de convite
    Então devo ver o aviso "Link copiado."
    E o link copiado deve ser o link de convite do grupo
    Quando redefino o link de convite
    Então devo ver o aviso "Link redefinido."
    E o link de convite deve mudar

  Cenário: Entrar em um grupo pelo link de convite
    Dado que existem duas pessoas amigas entre si no HealphHub
    E que uma delas criou o grupo "[Automação] Grupo aberto" e me mandou o link de convite
    Quando abro o link de convite do grupo
    Então devo ver o convite do grupo "[Automação] Grupo aberto" com 2 participantes
    Quando entro no grupo pelo convite
    Então devo ver o aviso "Você entrou no grupo."
    E o grupo "[Automação] Grupo aberto" deve abrir com 3 participantes
    E devo ver o aviso do grupo "Você entrou usando o link de convite"

  Cenário: Sair de um grupo e apagá-lo da lista
    Dado que tenho um amigo no HealphHub
    E que criei o grupo "[Automação] Grupo temporário" com esse amigo
    Quando abro as informações do grupo
    E saio do grupo
    Então o grupo deve ficar só para leitura
    E devo ver o aviso do grupo "Você saiu"
    Quando apago o grupo da minha lista
    Então o grupo "[Automação] Grupo temporário" não deve aparecer na lista de conversas
