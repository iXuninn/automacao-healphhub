# language: pt

@logado @eventos
Funcionalidade: Eventos
  Como profissional da saúde logado
  Quero criar, encontrar e participar de eventos
  Para acompanhar congressos, cursos e encontros da minha área

  # Todo evento dos testes começa com "[Automação]": no fim do cenário, os que a conta de teste criou
  # são excluídos, a presença confirmada é desfeita e os salvos são removidos. A outra pessoa (conta
  # descartável) apaga a própria conta no fim, levando junto os eventos dela.
  # Imagem de capa: sem armazenamento S3 no ambiente local, o envio da imagem é simulado.
  # Ingressos: a compra vai só até a tela de pagamento, com a resposta do pagamento simulada.
  # Nenhum pedido é criado e nada é cobrado.

  Contexto:
    Dado que estou logado no HealphHub

  @regressao
  Cenário: Abrir a tela de Eventos
    Quando abro a tela de Eventos
    Então devo ver a tela de Eventos com as abas Descobrir, Seus eventos e Perto de você

  Esquema do Cenário: Abrir a aba <aba> dos eventos
    Quando abro a tela de Eventos
    E abro a aba "<aba>" dos eventos
    Então devo ver a aba "<aba>" dos eventos com o título "<titulo>"

    Exemplos:
      | aba           | titulo        |
      | Seus eventos  | Seus eventos  |
      | Perto de você | Perto de você |
      | Descobrir     | Eventos em destaque |

  @regressao
  Cenário: Criar um evento presencial
    Quando abro a tela de Eventos
    E crio o evento "[Automação] Congresso de Cardiologia" na data "15 a 18 de outubro de 2027" em "Centro de Eventos, Pelotas - RS" com a descrição "Palestras e oficinas sobre cardiologia."
    Então devo ver o aviso "Evento criado com sucesso!"
    E a janela de criação do evento deve fechar
    E devo ver a aba "Seus eventos" dos eventos com o título "Seus eventos"
    E o cartão do evento "[Automação] Congresso de Cardiologia" deve mostrar o selo "Presencial", a data "15 a 18 de outubro de 2027" e o local "Centro de Eventos, Pelotas - RS"
    E devo ver o evento "[Automação] Congresso de Cardiologia" na lista Você organiza

  Cenário: Criar um evento online com imagem de capa
    Quando abro a tela de Eventos
    E crio o evento online "[Automação] Webinar de Pediatria" com a imagem "imagem-teste.png"
    Então devo ver o aviso "Evento criado com sucesso!"
    E o evento deve ser enviado com o tipo "Online" e a imagem enviada
    E o cartão do evento "[Automação] Webinar de Pediatria" deve mostrar o selo "Webinar Online" e a imagem enviada

  Esquema do Cenário: Não criar evento sem <campo>
    Quando abro a tela de Eventos
    E tento criar um evento sem o campo "<campo>"
    Então devo ver o aviso "Por favor, preencha título, data, local e descrição do evento."
    E nenhum evento deve ser criado

    Exemplos:
      | campo     |
      | título    |
      | data      |
      | local     |
      | descrição |

  Cenário: Não criar evento com venda de ingressos sem os preços
    Quando abro a tela de Eventos
    E tento criar um evento vendendo ingressos sem informar os preços
    Então devo ver o aviso "Preencha preço inteira, preço meia e quantidade de ingressos."
    E nenhum evento deve ser criado

  Cenário: Ver quanto recebo por ingresso depois da taxa
    Quando abro a tela de Eventos
    E abro a criação de evento
    E ativo a venda de ingressos com inteira "100" e meia "50"
    Então devo ver a prévia "Você recebe R$ 93,00 por ingresso inteiro e R$ 46,50 por meia-entrada"

  Cenário: Ver os detalhes de um evento que organizo
    Dado que organizo o evento "[Automação] Jornada de Enfermagem"
    Quando abro a tela de Eventos
    E abro esse evento pela lista Você organiza
    Então devo ver os detalhes do evento criado por mim
    E devo poder editar e excluir o evento

  @regressao
  Cenário: Editar um evento que organizo
    Dado que organizo o evento "[Automação] Simpósio antigo"
    Quando abro a tela de Eventos
    E abro esse evento pela lista Você organiza
    E edito o evento
    Então devo ver a edição do evento preenchida com os dados atuais
    Quando mudo o título do evento para "[Automação] Simpósio renovado"
    Então devo ver o aviso "Evento atualizado com sucesso!"
    E devo ver o evento "[Automação] Simpósio renovado" na lista Você organiza
    E o evento "[Automação] Simpósio antigo" não deve aparecer na lista Você organiza

  Cenário: Excluir um evento que organizo
    Dado que organizo o evento "[Automação] Evento para excluir"
    Quando abro a tela de Eventos
    E abro esse evento pela lista Você organiza
    E excluo o evento
    Então devo ver o aviso "Evento excluído com sucesso."
    E o evento "[Automação] Evento para excluir" não deve aparecer na lista Você organiza

  Cenário: Pesquisar eventos
    Dado que organizo o evento "[Automação] Curso de Suturas"
    E que organizo o evento "[Automação] Encontro de Fisioterapia"
    Quando abro a tela de Eventos
    E abro a aba "Seus eventos" dos eventos
    E pesquiso "suturas" nos eventos
    Então o evento "[Automação] Curso de Suturas" deve aparecer na busca
    E o evento "[Automação] Encontro de Fisioterapia" não deve aparecer na busca

  Cenário: Ver um evento que já terminou em Eventos arquivados
    Dado que organizo o evento "[Automação] Congresso encerrado" que já terminou
    Quando abro a tela de Eventos
    Então o evento "[Automação] Congresso encerrado" não deve aparecer na lista Você organiza
    Quando abro os eventos arquivados
    Então devo ver o evento "[Automação] Congresso encerrado" em "Arquivados"

  @regressao
  Cenário: Confirmar presença no evento de outra pessoa
    Dado que existe outra pessoa no HealphHub
    E que essa pessoa criou o evento "[Automação] Encontro de Residentes"
    Quando abro a tela de Eventos
    E abro o evento "[Automação] Encontro de Residentes" em "Descobrir"
    Então devo ver os detalhes do evento criado por essa pessoa
    E não devo poder editar nem excluir o evento
    Quando confirmo presença no evento
    Então devo ver a confirmação de presença
    Quando fecho a confirmação de presença
    E abro a aba "Seus eventos" dos eventos
    Então devo ver o evento "[Automação] Encontro de Residentes" em "Seus eventos"
    E o evento "[Automação] Encontro de Residentes" não deve aparecer em "Descobrir"
    Quando volto para o Início
    Então devo ver o evento "[Automação] Encontro de Residentes" na minha Agenda

  Cenário: Evento online mostra o acesso à transmissão
    Dado que existe outra pessoa no HealphHub
    E que essa pessoa criou o evento online "[Automação] Live de Neurologia"
    Quando abro a tela de Eventos
    E abro o evento "[Automação] Live de Neurologia" em "Descobrir"
    Então devo ver o acesso à transmissão sem o botão Participar

  Cenário: Salvar um evento e vê-lo nos itens salvos
    Dado que existe outra pessoa no HealphHub
    E que essa pessoa criou o evento "[Automação] Evento para salvar"
    Quando abro a tela de Eventos
    E salvo o evento em "Descobrir"
    Então o evento deve ficar marcado como salvo
    Quando abro meus itens salvos
    E abro a aba "Eventos" dos itens salvos
    Então devo ver o evento "[Automação] Evento para salvar" nos itens salvos
    Quando removo o evento dos salvos na tela de itens salvos
    Então o evento deve aparecer desmarcado nos itens salvos

  @regressao
  Cenário: Calcular o resumo da compra de ingressos
    Dado que existe outra pessoa no HealphHub
    E que essa pessoa criou o evento "[Automação] Congresso com ingressos" com venda de ingressos
    Quando abro a tela de Eventos
    E abro o evento "[Automação] Congresso com ingressos" em "Descobrir"
    E abro a compra de ingresso
    Então o resumo deve mostrar "Ingresso inteiro" a "R$ 100,00", quantidade 1 e total "R$ 100,00"
    E o envio do comprovante de meia-entrada deve estar "escondido"
    Quando informo 3 ingressos
    Então o resumo deve mostrar "Ingresso inteiro" a "R$ 100,00", quantidade 3 e total "R$ 300,00"
    Quando escolho o ingresso "Meia-entrada"
    Então o resumo deve mostrar "Ingresso meia-entrada" a "R$ 50,00", quantidade 3 e total "R$ 150,00"
    E o envio do comprovante de meia-entrada deve estar "visível"
    Quando informo 11 ingressos
    Então devo ver o aviso de disponibilidade "Restam apenas 10 ingresso(s) disponível(is)."
    Quando informo 10 ingressos
    Então o pagamento deve estar liberado

  Cenário: Não comprar meia-entrada sem comprovante
    Dado que existe outra pessoa no HealphHub
    E que essa pessoa criou o evento "[Automação] Curso com meia-entrada" com venda de ingressos
    Quando abro a tela de Eventos
    E abro o evento "[Automação] Curso com meia-entrada" em "Descobrir"
    E abro a compra de ingresso
    E escolho o ingresso "Meia-entrada"
    E tento prosseguir para o pagamento
    Então devo ver o aviso "Anexe o comprovante de meia-entrada para continuar."
    E nenhum pedido de ingresso deve ser criado

  Cenário: Prosseguir até a tela de pagamento
    Dado que existe outra pessoa no HealphHub
    E que essa pessoa criou o evento "[Automação] Workshop pago" com venda de ingressos
    Quando abro a tela de Eventos
    E abro o evento "[Automação] Workshop pago" em "Descobrir"
    E abro a compra de ingresso
    E informo 2 ingressos
    E prossigo para o pagamento
    Então o pedido deve ser de 2 ingressos "inteira" sem comprovante
    E devo ver a tela de pagamento com o aviso do ambiente de teste

  # Bug B-06 (aberto): a tela "Gerenciar Ingressos" sempre mostra "Não foi possível carregar as
  # vendas agora." (erro no servidor). Cenário pulado até o site ser corrigido: depois, tirar o @skip.
  @skip @bug-B-06
  Cenário: Acompanhar as vendas de ingressos de um evento que organizo
    Dado que organizo o evento "[Automação] Congresso à venda" com venda de ingressos
    Quando abro o menu do usuário
    E escolho "Gerenciar Ingressos" no menu do usuário
    Então devo ver o gerenciamento de ingressos
    E o evento "[Automação] Congresso à venda" deve mostrar "0 / 10 ingressos vendidos"
    Quando abro os pedidos do evento "[Automação] Congresso à venda"
    Então devo ver o aviso "Nenhum pedido ainda." nos pedidos

  Cenário: Meus ingressos no perfil
    Quando abro meu perfil
    Então devo ver "Nenhum ingresso comprado ainda." em Meus Ingressos
