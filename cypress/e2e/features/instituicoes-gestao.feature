# language: pt
@logado @instituicoes
Funcionalidade: Configurações e equipe de uma instituição
  Como quem administra a página de uma instituição
  Quero editar o perfil e o endereço da página e cuidar da equipe
  Para manter a página certa e dividir a gestão com outras pessoas

  # A "outra pessoa" é uma conta descartável. Para virar administradora ou dona de uma página ela
  # precisa de verificação em duas etapas: a marcação é ligada pelo banco LOCAL só nela, só durante o
  # cenário. As instituições "[Automação]" são apagadas antes e depois de cada cenário.

  Contexto:
    Dado que estou logado no HealphHub

  # ---------- Perfil ----------
  @regressao
  Cenário: Editar o nome da instituição
    Dado que administro a instituição "[Automação] Clínica Gestão", ainda não verificada
    Quando abro as configurações da minha instituição "[Automação] Clínica Gestão"
    E mudo o nome da instituição para "[Automação] Clínica Gestão Renomeada"
    Então devo ver o aviso "Perfil da instituição atualizado!"
    E o nome da página deve ser "[Automação] Clínica Gestão Renomeada"

  Esquema do Cenário: Perfil da instituição não salva com dados inválidos (<caso>)
    Dado que administro a instituição "[Automação] Clínica Gestão", ainda não verificada
    Quando abro as configurações da minha instituição "[Automação] Clínica Gestão"
    E tento salvar o perfil da instituição com:
      | nome | <nome> |
      | cnpj | <cnpj> |
    Então devo ver o erro do perfil "<erro>"
    E nada deve ter sido salvo na instituição

    Exemplos:
      | caso          | nome                       | cnpj               | erro                                              |
      | nome em branco |                            |                    | O nome da instituição não pode ficar em branco. |
      | CNPJ inválido | [Automação] Clínica Gestão | 11.111.111/1111-11 | CNPJ inválido.                                    |

  Cenário: Mudar o nome de uma página verificada pede confirmação e tira o selo
    Dado que administro a instituição verificada "[Automação] Hospital Verificado"
    Quando abro as configurações da minha instituição "[Automação] Hospital Verificado"
    E mudo o nome da instituição verificada para "[Automação] Hospital Novo Nome"
    Então devo ver o pedido de confirmação "Esta página é verificada. Mudar o nome ou o CNPJ remove o selo até uma nova verificação. Continuar?"
    Quando confirmo que quero salvar mesmo assim
    Então devo ver o aviso "Perfil da instituição atualizado!"
    E o nome da página deve ser "[Automação] Hospital Novo Nome"
    E a página não deve ter o selo de verificada

  # ---------- URL personalizada ----------
  @regressao
  Cenário: Mudar a URL personalizada da página
    Dado que administro a instituição "[Automação] Clínica Gestão", ainda não verificada
    Quando abro as configurações da minha instituição "[Automação] Clínica Gestão"
    E mudo a URL personalizada para "automacao-clinica-gestao"
    Então devo ver o aviso "Link personalizado atualizado!"
    E o endereço do navegador deve ser "/pagina/automacao-clinica-gestao"
    Quando abro o endereço "/pagina/automacao-clinica-gestao"
    Então devo estar na página da instituição "[Automação] Clínica Gestão"

  Cenário: URL personalizada curta demais não é salva
    Dado que administro a instituição "[Automação] Clínica Gestão", ainda não verificada
    Quando abro as configurações da minha instituição "[Automação] Clínica Gestão"
    E tento mudar a URL personalizada para "ab"
    Então devo ver o erro da URL "A URL personalizada deve ter de 3 a 30 caracteres."
    E nada deve ter sido salvo na instituição

  Cenário: URL personalizada já usada por outra instituição
    Dado que existe a instituição "[Automação] Hospital Vizinho" com a URL personalizada "automacao-hospital-vizinho"
    E que administro a instituição "[Automação] Clínica Gestão", ainda não verificada
    Quando abro as configurações da minha instituição "[Automação] Clínica Gestão"
    E tento mudar a URL personalizada para "automacao-hospital-vizinho", já usada
    Então devo ver o erro da URL "Esse link já está em uso por outra instituição."

  # ---------- Equipe ----------
  @regressao
  Cenário: Convidar uma pessoa para a equipe
    Dado que existe outra pessoa na plataforma
    E que administro a instituição "[Automação] Clínica Gestão", ainda não verificada
    Quando abro as configurações da minha instituição "[Automação] Clínica Gestão"
    E convido a outra pessoa para a equipe como "Editor"
    Então devo ver o aviso "Convite enviado. A pessoa precisa aceitar pela notificação."
    E devo ver o convite pendente da outra pessoa como "Editor"
    E devo me ver na equipe como "Proprietário"

  Cenário: Cancelar um convite pendente
    Dado que existe outra pessoa na plataforma
    E que administro a instituição "[Automação] Clínica Gestão", ainda não verificada
    E que convidei a outra pessoa para a equipe como "Recrutador"
    Quando abro as configurações da minha instituição "[Automação] Clínica Gestão"
    Então devo ver o convite pendente da outra pessoa como "Recrutador"
    Quando cancelo o convite da outra pessoa
    Então não devo ver convite pendente da outra pessoa

  @regressao
  Cenário: Quem aceita o convite aparece na equipe e no histórico
    Dado que existe outra pessoa na plataforma
    E que administro a instituição "[Automação] Clínica Gestão", ainda não verificada
    E que a outra pessoa entrou na equipe da minha instituição como "Editor"
    Quando abro as configurações da minha instituição "[Automação] Clínica Gestão"
    Então devo ver a outra pessoa na equipe como "Editor"
    Quando abro o histórico da página
    Então o histórico deve mostrar "criou a página"
    E o histórico deve mostrar sobre a outra pessoa "convidou {pessoa} como Editor"
    E o histórico deve mostrar sobre a outra pessoa "{pessoa} entrou na equipe como Editor"

  Cenário: Mudar o papel de alguém da equipe
    Dado que existe outra pessoa na plataforma
    E que administro a instituição "[Automação] Clínica Gestão", ainda não verificada
    E que a outra pessoa entrou na equipe da minha instituição como "Editor"
    Quando abro as configurações da minha instituição "[Automação] Clínica Gestão"
    E mudo o papel da outra pessoa para "Recrutador"
    Então devo ver o aviso "Papel atualizado."
    E devo ver a outra pessoa na equipe como "Recrutador"
    E o papel da outra pessoa deve ser "Recrutador" na plataforma

  Cenário: Só vira administrador quem tem verificação em duas etapas
    Dado que existe outra pessoa na plataforma
    E que administro a instituição "[Automação] Clínica Gestão", ainda não verificada
    E que a outra pessoa entrou na equipe da minha instituição como "Editor"
    Quando abro as configurações da minha instituição "[Automação] Clínica Gestão"
    E tento mudar o papel da outra pessoa para "Administrador"
    Então devo ver o aviso "Essa pessoa precisa ativar a autenticação em duas etapas antes de virar administradora."
    E devo ver a outra pessoa na equipe como "Editor"
    E o papel da outra pessoa deve ser "Editor" na plataforma

  Cenário: Remover alguém da equipe
    Dado que existe outra pessoa na plataforma
    E que administro a instituição "[Automação] Clínica Gestão", ainda não verificada
    E que a outra pessoa entrou na equipe da minha instituição como "Analista"
    Quando abro as configurações da minha instituição "[Automação] Clínica Gestão"
    E removo a outra pessoa da equipe
    Então a outra pessoa não deve estar na equipe
    Quando abro o histórico da página
    Então o histórico deve mostrar sobre a outra pessoa "removeu {pessoa} da equipe"

  Cenário: Transferir a propriedade da página para um administrador
    Dado que existe outra pessoa na plataforma
    E que administro a instituição "[Automação] Clínica Gestão", ainda não verificada
    E que a outra pessoa entrou na equipe da minha instituição como "Administrador"
    Quando abro as configurações da minha instituição "[Automação] Clínica Gestão"
    E transfiro a propriedade da página para a outra pessoa
    Então devo ver o aviso de que a outra pessoa agora é proprietária
    E devo ver a outra pessoa na equipe como "Proprietário"
    E devo me ver na equipe como "Administrador"
    E o papel da outra pessoa deve ser "Proprietário" na plataforma

  Cenário: Quem é proprietário não tem a opção de sair da equipe
    Dado que administro a instituição "[Automação] Clínica Gestão", ainda não verificada
    Quando abro as configurações da minha instituição "[Automação] Clínica Gestão"
    Então devo me ver na equipe como "Proprietário"
    E não devo ver a opção de sair da equipe

  Cenário: Quem é editor só vê a equipe e pode sair dela
    Dado que entrei como "Editor" na equipe da instituição "[Automação] Hospital Parceiro" de outra pessoa
    Quando abro as configurações da minha instituição "[Automação] Hospital Parceiro"
    Então devo ver só a equipe nas configurações
    E devo me ver na equipe como "Editor"
    Quando saio da equipe da instituição
    Então não devo ver as opções de quem administra a página

  # ---------- Funcionários ----------
  Cenário: Registrar e remover um funcionário sem perfil na plataforma
    Dado que administro a instituição "[Automação] Clínica Gestão", ainda não verificada
    Quando abro as configurações da minha instituição "[Automação] Clínica Gestão"
    E adiciono o funcionário "Dra. Ana Automação" sem vincular perfil
    Então devo ver o funcionário "Dra. Ana Automação"
    Quando removo o funcionário "Dra. Ana Automação"
    Então a lista de funcionários deve estar vazia
