# language: pt
@logado @instituicoes
Funcionalidade: Matrículas da instituição de ensino
  Como quem administra a página de uma instituição de ensino
  Quero cadastrar as matrículas válidas e ver quem já informou cada uma
  Para conferir automaticamente o vínculo de estudantes com a instituição

  Contexto:
    Dado que estou logado no HealphHub

  @regressao
  Cenário: Cadastrar várias matrículas de uma vez
    Dado que administro a instituição de ensino "[Automação] Faculdade Matrículas"
    Quando abro as matrículas da minha instituição "[Automação] Faculdade Matrículas"
    Então a lista de matrículas deve mostrar "Nenhuma matrícula cadastrada ainda."
    Quando cadastro as matrículas "2024003, 2024001, 2024002"
    Então devo ver as matrículas em ordem:
      | número  | situação | vínculo           |
      | 2024001 | Ativa    | Ainda sem vínculo |
      | 2024002 | Ativa    | Ainda sem vínculo |
      | 2024003 | Ativa    | Ainda sem vínculo |
    E o campo de matrículas deve ficar vazio

  Cenário: Matrícula já cadastrada não é duplicada
    Dado que administro a instituição de ensino "[Automação] Faculdade Matrículas"
    E que a minha instituição tem as matrículas "2024001"
    Quando abro as matrículas da minha instituição "[Automação] Faculdade Matrículas"
    E cadastro as matrículas "2024001, 2024002, 2024002"
    Então devo ver as matrículas em ordem:
      | número  | situação | vínculo           |
      | 2024001 | Ativa    | Ainda sem vínculo |
      | 2024002 | Ativa    | Ainda sem vínculo |

  Cenário: Campo de matrículas em branco não é enviado
    Dado que administro a instituição de ensino "[Automação] Faculdade Matrículas"
    Quando abro as matrículas da minha instituição "[Automação] Faculdade Matrículas"
    E tento cadastrar matrículas em branco
    Então nenhuma matrícula deve ter sido enviada
    E a lista de matrículas deve mostrar "Nenhuma matrícula cadastrada ainda."

  Cenário: Matrícula com mais de 50 caracteres é recusada
    Dado que administro a instituição de ensino "[Automação] Faculdade Matrículas"
    Quando abro as matrículas da minha instituição "[Automação] Faculdade Matrículas"
    E tento cadastrar uma matrícula com 51 caracteres
    Então devo ver o aviso "Cada número de matrícula deve ter no máximo 50 caracteres."
    E a lista de matrículas deve mostrar "Nenhuma matrícula cadastrada ainda."

  @regressao
  Cenário: Desativar e reativar uma matrícula
    Dado que administro a instituição de ensino "[Automação] Faculdade Matrículas"
    E que a minha instituição tem as matrículas "2024001, 2024002"
    Quando abro as matrículas da minha instituição "[Automação] Faculdade Matrículas"
    E desativo a matrícula "2024001"
    Então a matrícula "2024001" deve estar "Inativa"
    E a matrícula "2024002" deve estar "Ativa"
    Quando reativo a matrícula "2024001"
    Então a matrícula "2024001" deve estar "Ativa"

  Cenário: Buscar uma matrícula
    Dado que administro a instituição de ensino "[Automação] Faculdade Matrículas"
    E que a minha instituição tem as matrículas "2024001, 2024002, 2025001"
    Quando abro as matrículas da minha instituição "[Automação] Faculdade Matrículas"
    E busco a matrícula "2025"
    Então devo ver as matrículas em ordem:
      | número  | situação | vínculo           |
      | 2025001 | Ativa    | Ainda sem vínculo |
    Quando busco a matrícula "9999"
    Então a lista de matrículas deve mostrar "Nenhuma matrícula encontrada pra essa busca."

  Cenário: Muitas matrículas são divididas em páginas de 10
    Dado que administro a instituição de ensino "[Automação] Faculdade Matrículas"
    E que a minha instituição tem 12 matrículas a partir de "2024001"
    Quando abro as matrículas da minha instituição "[Automação] Faculdade Matrículas"
    Então devo ver 10 matrículas e a indicação "Página 1 de 2"
    Quando vou para a próxima página de matrículas
    Então devo ver 2 matrículas e a indicação "Página 2 de 2"

  @regressao
  Cenário: Matrícula informada por uma pessoa mostra quem é e o curso
    Dado que administro a instituição de ensino "[Automação] Faculdade Matrículas"
    E que a minha instituição tem as matrículas "2024001, 2024002"
    E que a outra pessoa informou no perfil a matrícula "2024002" no curso "Medicina"
    Quando abro as matrículas da minha instituição "[Automação] Faculdade Matrículas"
    Então a matrícula "2024002" deve mostrar a outra pessoa no curso "Medicina"
    E a matrícula "2024001" deve continuar sem vínculo
    Quando busco pelo nome da outra pessoa nas matrículas
    Então devo ver só a matrícula "2024002"

  Cenário: Instituição que não é de ensino não tem matrículas
    Dado que administro a instituição "[Automação] Hospital Matrículas" do tipo "Hospital"
    Quando abro as configurações da minha instituição "[Automação] Hospital Matrículas"
    Então não devo ver a opção de cadastrar matrículas
