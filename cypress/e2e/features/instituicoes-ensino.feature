# language: pt
@logado @instituicoes
Funcionalidade: Campus, salas e cursos de uma instituição de ensino
  Como quem administra a página de uma instituição de ensino
  Quero cadastrar os campus, as salas e os cursos com professores e grade curricular
  Para alunos e interessados conhecerem a estrutura da instituição

  Contexto:
    Dado que estou logado no HealphHub

  # ---------- Campus (aba Ensalamento) ----------
  @regressao
  Cenário: Adicionar e remover um campus
    Dado que administro a instituição de ensino "[Automação] Faculdade Campus"
    Quando abro a aba "Ensalamento" da minha instituição "[Automação] Faculdade Campus"
    E adiciono o campus "Campus Saúde"
    Então devo ver o campus "Campus Saúde"
    Quando removo o campus "Campus Saúde"
    Então a lista de campus deve estar vazia

  Cenário: Campus sem nome não é enviado
    Dado que administro a instituição de ensino "[Automação] Faculdade Campus"
    Quando abro a aba "Ensalamento" da minha instituição "[Automação] Faculdade Campus"
    E tento adicionar um campus sem nome
    Então nenhum campus deve ter sido enviado
    E a lista de campus deve estar vazia

  # Bug B-11: o campus novo só aparece na escolha de campus da sala depois de recarregar a página.
  @skip @bug-B-11
  Cenário: Campus recém-criado já aparece na escolha de campus da sala
    Dado que administro a instituição de ensino "[Automação] Faculdade Campus"
    Quando abro a aba "Ensalamento" da minha instituição "[Automação] Faculdade Campus"
    E adiciono o campus "Campus Norte"
    Então o campus "Campus Norte" deve aparecer na escolha de campus da sala

  # ---------- Salas ----------
  @regressao
  Cenário: Adicionar uma sala num campus e remover
    Dado que administro a instituição de ensino "[Automação] Faculdade Campus"
    E que a minha instituição tem o campus "Campus Saúde"
    Quando abro a aba "Ensalamento" da minha instituição "[Automação] Faculdade Campus"
    E adiciono a sala:
      | nome       | Sala N101    |
      | campus     | Campus Saúde |
      | capacidade | 40           |
      | observação | Possui maca  |
    Então devo ver a sala "Sala N101"
    E a sala "Sala N101" deve estar no campus "Campus Saúde" com capacidade 40
    Quando removo a sala "Sala N101"
    Então a lista de salas deve estar vazia

  Cenário: Quem visita a página não cadastra campus nem salas
    Dado que outra pessoa administra a instituição de ensino "[Automação] Faculdade Vizinha" com o curso "Medicina"
    Quando abro Instituições
    E abro a aba "Descobrir" das instituições
    E abro a página da instituição "[Automação] Faculdade Vizinha"
    E abro a aba "Ensalamento" da página
    Então não devo ver as opções de cadastrar campus e salas

  # ---------- Cursos (aba Cursos) ----------
  @regressao
  Cenário: Adicionar um curso
    Dado que administro a instituição de ensino "[Automação] Faculdade Cursos"
    Quando abro a aba "Cursos" da minha instituição "[Automação] Faculdade Cursos"
    E adiciono o curso:
      | nome          | Medicina                         |
      | descrição     | Graduação em Medicina com internato. |
      | carga horária | 7200 horas                       |
      | duração       | 6 anos                           |
      | modalidade    | Presencial                       |
    Então devo ver o curso "Medicina" com "Graduação em Medicina com internato. | 7200 horas • 6 anos • Presencial"

  Cenário: Curso sem nome não é salvo
    Dado que administro a instituição de ensino "[Automação] Faculdade Cursos"
    Quando abro a aba "Cursos" da minha instituição "[Automação] Faculdade Cursos"
    E tento adicionar o curso:
      | nome     |      |
      | duração  | 4 anos |
    Então devo ver o erro do curso "Informe o nome do curso."
    E nenhum curso deve ter sido enviado

  Cenário: Editar um curso
    Dado que administro a instituição de ensino "[Automação] Faculdade Cursos"
    E que a minha instituição tem o curso "Enfermagem"
    Quando abro a aba "Cursos" da minha instituição "[Automação] Faculdade Cursos"
    E edito o curso "Enfermagem" mudando:
      | nome       | Enfermagem Noturno |
      | modalidade | Híbrido            |
    Então devo ver o curso "Enfermagem Noturno" com "Híbrido"

  Cenário: Excluir um curso
    Dado que administro a instituição de ensino "[Automação] Faculdade Cursos"
    E que a minha instituição tem o curso "Enfermagem"
    Quando abro a aba "Cursos" da minha instituição "[Automação] Faculdade Cursos"
    E excluo o curso "Enfermagem"
    Então a lista de cursos deve estar vazia

  # ---------- Professores e grade curricular ----------
  @regressao
  Cenário: Adicionar e remover um professor do curso
    Dado que administro a instituição de ensino "[Automação] Faculdade Cursos"
    E que a minha instituição tem o curso "Medicina"
    Quando abro a aba "Cursos" da minha instituição "[Automação] Faculdade Cursos"
    E abro o curso "Medicina"
    E adiciono o professor "Prof. Carlos Automação" da disciplina "Anatomia"
    Então devo ver o professor "Prof. Carlos Automação — Anatomia"
    Quando removo o professor "Prof. Carlos Automação"
    Então o curso deve ficar sem professores

  Cenário: Vincular o perfil de uma pessoa da plataforma como professora
    Dado que existe outra pessoa na plataforma
    E que administro a instituição de ensino "[Automação] Faculdade Cursos"
    E que a minha instituição tem o curso "Medicina"
    Quando abro a aba "Cursos" da minha instituição "[Automação] Faculdade Cursos"
    E abro o curso "Medicina"
    E adiciono como professor o perfil da outra pessoa
    Então devo ver a outra pessoa como professora com o perfil vinculado

  Cenário: Professor sem nome nem perfil não é enviado
    Dado que administro a instituição de ensino "[Automação] Faculdade Cursos"
    E que a minha instituição tem o curso "Medicina"
    Quando abro a aba "Cursos" da minha instituição "[Automação] Faculdade Cursos"
    E abro o curso "Medicina"
    E tento adicionar um professor sem nome
    Então devo ver o aviso "Informe o nome do professor ou vincule um perfil."
    E nenhum professor deve ter sido enviado

  @regressao
  Cenário: Montar e desfazer a grade curricular
    Dado que administro a instituição de ensino "[Automação] Faculdade Cursos"
    E que a minha instituição tem o curso "Medicina"
    Quando abro a aba "Cursos" da minha instituição "[Automação] Faculdade Cursos"
    E abro o curso "Medicina"
    E adiciono a disciplina "Anatomia Humana" no semestre "1" com carga "80h"
    E adiciono a disciplina "Fisiologia" no semestre "2" com carga "60h"
    Então devo ver na grade o "1º Semestre" com a disciplina "Anatomia Humana" de "80h"
    E devo ver na grade o "2º Semestre" com a disciplina "Fisiologia" de "60h"
    Quando removo a disciplina "Anatomia Humana"
    E removo a disciplina "Fisiologia"
    Então a grade curricular deve ficar vazia

  Cenário: Disciplina sem semestre não é enviada
    Dado que administro a instituição de ensino "[Automação] Faculdade Cursos"
    E que a minha instituição tem o curso "Medicina"
    Quando abro a aba "Cursos" da minha instituição "[Automação] Faculdade Cursos"
    E abro o curso "Medicina"
    E tento adicionar a disciplina "Anatomia Humana" sem informar o semestre
    Então devo ver o aviso "Informe o semestre e o nome da disciplina."
    E nenhuma disciplina deve ter sido enviada

  Cenário: Quem visita a página vê os cursos mas não edita
    Dado que outra pessoa administra a instituição de ensino "[Automação] Faculdade Vizinha" com o curso "Medicina"
    Quando abro Instituições
    E abro a aba "Descobrir" das instituições
    E abro a página da instituição "[Automação] Faculdade Vizinha"
    E abro a aba "Cursos" da página
    Então devo ver o curso "Medicina"
    E não devo ver as opções de cadastrar e editar cursos
    Quando abro o curso "Medicina"
    Então não devo ver as opções de cadastrar professores e disciplinas
