# language: pt
@logado @instituicoes
Funcionalidade: Ensalamento de uma instituição de ensino
  Como quem administra a página de uma instituição de ensino
  Quero montar a grade de aulas fixas de cada sala e os agendamentos do mês
  Para alunos e professores saberem o que acontece em cada sala

  Contexto:
    Dado que estou logado no HealphHub

  # ---------- Campus e salas pelas abas da grade ----------
  @regressao
  Cenário: Criar campus e sala pelas abas da grade
    Dado que administro a instituição de ensino "[Automação] Faculdade Grade"
    Quando abro a aba "Ensalamento" da minha instituição "[Automação] Faculdade Grade"
    Então devo ver na barra de campus o aviso "Nenhum campus ainda — adicione quantos precisar (ex: Campus 1, Campus Saúde)."
    Quando adiciono pela barra o campus "Campus Saúde"
    Então o campus "Campus Saúde" deve estar selecionado na grade
    E devo ver na barra de salas o aviso "Nenhuma sala neste campus ainda — adicione a primeira."
    E a grade deve mostrar "Selecione uma sala acima."
    Quando adiciono pela barra a sala "Sala N101"
    Então a sala "Sala N101" deve estar selecionada na grade
    E o cabeçalho da grade deve mostrar a sala "Sala N101" do "Campus Saúde"
    E a grade deve mostrar "Nenhum horário cadastrado ainda."

  # ---------- Horários ----------
  @regressao
  Cenário: Gerar os horários das 07h às 23h
    Dado que administro a instituição de ensino "[Automação] Faculdade Grade"
    E que a minha instituição tem a sala "Sala N101" no campus "Campus Saúde"
    Quando abro a aba "Ensalamento" da minha instituição "[Automação] Faculdade Grade"
    E gero os horários das 07h às 23h
    Então devo ver o aviso "16 horário(s) adicionado(s)."
    E a grade deve ter 16 horários
    E o primeiro horário deve ser "07:00 - 08:00"
    E o último horário deve ser "22:00 - 23:00"

  Cenário: Gerar os horários de novo não duplica
    Dado que administro a instituição de ensino "[Automação] Faculdade Grade"
    E que a minha instituição tem a sala "Sala N101" no campus "Campus Saúde"
    E que a grade tem todos os horários das 07h às 23h
    Quando abro a aba "Ensalamento" da minha instituição "[Automação] Faculdade Grade"
    E gero os horários das 07h às 23h
    Então devo ver o aviso "Todos os horários das 07h às 23h já estão cadastrados."
    E nenhum horário deve ter sido criado
    E a grade deve ter 16 horários

  Cenário: Renomear um horário
    Dado que administro a instituição de ensino "[Automação] Faculdade Grade"
    E que a minha instituição tem a sala "Sala N101" no campus "Campus Saúde"
    E que a grade tem os horários "07:00 - 08:00" e "08:00 - 09:00"
    Quando abro a aba "Ensalamento" da minha instituição "[Automação] Faculdade Grade"
    E renomeio o horário "07:00 - 08:00" para "07:30 - 08:30"
    Então devo ver o horário "07:30 - 08:30"
    E não devo ver o horário "07:00 - 08:00"

  Cenário: Remover um horário junto com as aulas dele
    Dado que administro a instituição de ensino "[Automação] Faculdade Grade"
    E que a minha instituição tem a sala "Sala N101" no campus "Campus Saúde"
    E que a grade tem os horários "07:00 - 08:00" e "08:00 - 09:00"
    E que a sala tem a aula "Anatomia I" às "07:00 - 08:00" de "Segunda-feira"
    Quando abro a aba "Ensalamento" da minha instituição "[Automação] Faculdade Grade"
    E removo o horário "07:00 - 08:00"
    Então a grade deve ter 1 horários
    E não devo ver o horário "07:00 - 08:00"
    E a grade da minha instituição não deve ter mais aulas

  # ---------- Aulas ----------
  @regressao
  Cenário: Cadastrar uma aula com cor na grade da sala
    Dado que administro a instituição de ensino "[Automação] Faculdade Grade"
    E que a minha instituição tem a sala "Sala N101" no campus "Campus Saúde"
    E que a grade tem os horários "07:00 - 08:00" e "08:00 - 09:00"
    Quando abro a aba "Ensalamento" da minha instituição "[Automação] Faculdade Grade"
    E abro a aula de "Segunda-feira" às "07:00 - 08:00"
    Então a janela da aula deve ter o título "Segunda-feira - 07:00 - 08:00 · Sala N101"
    Quando preencho a aula "Anatomia I - Turma A" com a cor "#DCFCE7" e salvo
    Então devo ver a aula "Anatomia I - Turma A" às "07:00 - 08:00" de "Segunda-feira" com a cor "#DCFCE7"

  Cenário: Cada sala tem a sua própria grade
    Dado que administro a instituição de ensino "[Automação] Faculdade Grade"
    E que a minha instituição tem a sala "Sala N101" no campus "Campus Saúde"
    E que a minha instituição tem a sala "Sala N102" no campus "Campus Saúde"
    E que a grade tem os horários "07:00 - 08:00" e "08:00 - 09:00"
    E que a sala tem a aula "Anatomia I" às "07:00 - 08:00" de "Segunda-feira"
    Quando abro a aba "Ensalamento" da minha instituição "[Automação] Faculdade Grade"
    Então devo ver a aula "Anatomia I" às "07:00 - 08:00" de "Segunda-feira"
    Quando escolho a sala "Sala N102" na grade
    Então a aula de "Segunda-feira" às "07:00 - 08:00" deve estar vazia

  Cenário: Quem visita a página vê a grade mas não edita
    Dado que outra pessoa monta a grade da instituição de ensino "[Automação] Faculdade Vizinha" com a aula "Fisiologia" na "Sala V1"
    Quando abro Instituições
    E abro a aba "Descobrir" das instituições
    E abro a página da instituição "[Automação] Faculdade Vizinha"
    E abro a aba "Ensalamento" da página
    Então devo ver a aula "Fisiologia" às "07:00 - 08:00" de "Segunda-feira"
    E não devo ver as opções de editar a grade

  # Bug B-12: o horário da grade abre o campo de renomear também para quem só visita a página.
  @skip @bug-B-12
  Cenário: Quem visita a página não consegue renomear um horário
    Dado que outra pessoa monta a grade da instituição de ensino "[Automação] Faculdade Vizinha" com a aula "Fisiologia" na "Sala V1"
    Quando abro Instituições
    E abro a aba "Descobrir" das instituições
    E abro a página da instituição "[Automação] Faculdade Vizinha"
    E abro a aba "Ensalamento" da página
    E clico no horário "07:00 - 08:00"
    Então o horário "07:00 - 08:00" não deve virar um campo de edição

  # ---------- Agendamentos do mês ----------
  @regressao
  Cenário: Adicionar um agendamento no mês
    Dado que administro a instituição de ensino "[Automação] Faculdade Grade"
    E que a minha instituição tem a sala "Sala N101" no campus "Campus Saúde"
    Quando abro a aba "Ensalamento" da minha instituição "[Automação] Faculdade Grade"
    E abro os "Agendamentos recorrentes"
    Então devo ver o mês atual
    E a lista de agendamentos deve estar vazia
    Quando adiciono o agendamento:
      | título      | Reunião do colegiado |
      | dia         | Terça-feira          |
      | horário     | 19:00 - 21:00        |
      | sala        | Sala N101            |
      | observações | Trazer a pauta       |
    Então devo ver o agendamento "Reunião do colegiado" com "Terça-feira • 19:00 - 21:00 • Sala N101 | Trazer a pauta"

  Cenário: Agendamento sem título e horário não é enviado
    Dado que administro a instituição de ensino "[Automação] Faculdade Grade"
    Quando abro a aba "Ensalamento" da minha instituição "[Automação] Faculdade Grade"
    E abro os "Agendamentos recorrentes"
    E tento adicionar o agendamento:
      | título  | Reunião do colegiado |
      | horário |                      |
    Então devo ver o erro do agendamento "Informe o título e o horário."
    E nenhum agendamento deve ter sido enviado

  Cenário: Editar um agendamento
    Dado que administro a instituição de ensino "[Automação] Faculdade Grade"
    E que a minha instituição tem o agendamento "Reunião do colegiado" neste mês
    Quando abro a aba "Ensalamento" da minha instituição "[Automação] Faculdade Grade"
    E abro os "Agendamentos recorrentes"
    E edito o agendamento "Reunião do colegiado" mudando:
      | título  | Reunião extraordinária |
      | dia     | Sexta-feira            |
      | horário | 14:00 - 15:00          |
    Então devo ver o agendamento "Reunião extraordinária" com "Sexta-feira • 14:00 - 15:00"
    E não devo ver o agendamento "Reunião do colegiado"

  Cenário: Remover um agendamento
    Dado que administro a instituição de ensino "[Automação] Faculdade Grade"
    E que a minha instituição tem o agendamento "Reunião do colegiado" neste mês
    Quando abro a aba "Ensalamento" da minha instituição "[Automação] Faculdade Grade"
    E abro os "Agendamentos recorrentes"
    E removo o agendamento "Reunião do colegiado"
    Então a lista de agendamentos deve estar vazia

  Cenário: Cada mês tem os seus agendamentos
    Dado que administro a instituição de ensino "[Automação] Faculdade Grade"
    E que a minha instituição tem o agendamento "Reunião do colegiado" neste mês
    Quando abro a aba "Ensalamento" da minha instituição "[Automação] Faculdade Grade"
    E abro os "Agendamentos recorrentes"
    E vou para o mês seguinte
    Então devo ver o mês seguinte
    E a lista de agendamentos deve estar vazia
    Quando volto para o mês anterior
    Então devo ver o mês atual
    E devo ver o agendamento "Reunião do colegiado"

  Cenário: Quem visita a página vê os agendamentos mas não edita
    Dado que outra pessoa monta a grade da instituição de ensino "[Automação] Faculdade Vizinha" com a aula "Fisiologia" na "Sala V1"
    E que a outra pessoa tem o agendamento "Semana acadêmica" neste mês
    Quando abro Instituições
    E abro a aba "Descobrir" das instituições
    E abro a página da instituição "[Automação] Faculdade Vizinha"
    E abro a aba "Ensalamento" da página
    E abro os "Agendamentos recorrentes"
    Então devo ver o agendamento "Semana acadêmica"
    E não devo ver as opções de editar os agendamentos
