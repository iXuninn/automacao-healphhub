# language: pt
@logado @instituicoes
Funcionalidade: Votações (eleições) da atlética de uma instituição de ensino
  Como quem administra a página de uma instituição de ensino verificada
  Quero organizar as eleições da atlética, com chapas e candidatos
  Para os alunos vinculados à instituição votarem e verem o resultado

  # Votar pela tela exige ter a instituição nas atribuições do perfil. O perfil da conta de teste
  # não é alterado: quem vota é a outra pessoa (conta descartável), pela API.

  Contexto:
    Dado que estou logado no HealphHub

  Cenário: Página ainda não verificada não cria votação
    Dado que administro a instituição de ensino "[Automação] Faculdade Eleições" com a atlética "Atlética Automação"
    Quando abro a aba "Atléticas" da minha instituição "[Automação] Faculdade Eleições"
    E abro as votações da atlética "Atlética Automação"
    E tento criar a votação "Eleição da diretoria 2026"
    Então devo ver o erro da votação "Eleições só ficam disponíveis depois que a página é verificada."

  # ---------- Votação ----------
  @regressao
  Cenário: Criar uma votação
    Dado que administro a instituição de ensino verificada "[Automação] Faculdade Eleições" com a atlética "Atlética Automação"
    Quando abro a aba "Atléticas" da minha instituição "[Automação] Faculdade Eleições"
    E abro as votações da atlética "Atlética Automação"
    Então devo ver que não há votações
    Quando crio a votação "Eleição da diretoria 2026" com a descrição "Mandato de um ano."
    Então devo ver a votação "Eleição da diretoria 2026" em "Rascunho"
    E a votação "Eleição da diretoria 2026" deve mostrar "Mandato de um ano. | Votação em rascunho — os eleitores ainda não conseguem votar."
    E a votação "Eleição da diretoria 2026" deve estar sem chapas

  Cenário: Votação sem título não é enviada
    Dado que administro a instituição de ensino verificada "[Automação] Faculdade Eleições" com a atlética "Atlética Automação"
    Quando abro a aba "Atléticas" da minha instituição "[Automação] Faculdade Eleições"
    E abro as votações da atlética "Atlética Automação"
    E tento criar uma votação sem título
    Então devo ver o erro da votação "Informe o título da votação."
    E nenhuma votação deve ter sido enviada

  Cenário: Editar uma votação
    Dado que administro a instituição de ensino verificada "[Automação] Faculdade Eleições" com a atlética "Atlética Automação"
    E que a atlética tem a votação "Eleição da diretoria 2026"
    Quando abro a aba "Atléticas" da minha instituição "[Automação] Faculdade Eleições"
    E abro as votações da atlética "Atlética Automação"
    E mudo o título da votação "Eleição da diretoria 2026" para "Eleição da diretoria 2027"
    Então devo ver a votação "Eleição da diretoria 2027" em "Rascunho"
    E não devo ver a votação "Eleição da diretoria 2026"

  Cenário: Excluir uma votação
    Dado que administro a instituição de ensino verificada "[Automação] Faculdade Eleições" com a atlética "Atlética Automação"
    E que a atlética tem a votação "Eleição da diretoria 2026"
    Quando abro a aba "Atléticas" da minha instituição "[Automação] Faculdade Eleições"
    E abro as votações da atlética "Atlética Automação"
    E excluo a votação "Eleição da diretoria 2026"
    Então devo ver que não há votações

  # ---------- Chapas ----------
  @regressao
  Cenário: Adicionar uma chapa com candidatos
    Dado que administro a instituição de ensino verificada "[Automação] Faculdade Eleições" com a atlética "Atlética Automação"
    E que a atlética tem a votação "Eleição da diretoria 2026"
    Quando abro a aba "Atléticas" da minha instituição "[Automação] Faculdade Eleições"
    E abro as votações da atlética "Atlética Automação"
    E começo a chapa "Chapa Renovação" de número "1" na votação "Eleição da diretoria 2026" com a descrição "Mais esporte no campus."
    E adiciono à chapa o candidato "Ana Souza" para "Presidente"
    E adiciono à chapa o candidato "Bruno Lima" para "Tesoureiro"
    E salvo a chapa
    Então devo ver na votação "Eleição da diretoria 2026" a chapa "1 — Chapa Renovação" com "Mais esporte no campus. | Ana Souza — Presidente | Bruno Lima — Tesoureiro | 0 voto(s)"

  Cenário: Vincular o perfil de uma pessoa da plataforma como candidata
    Dado que existe outra pessoa na plataforma
    E que administro a instituição de ensino verificada "[Automação] Faculdade Eleições" com a atlética "Atlética Automação"
    E que a atlética tem a votação "Eleição da diretoria 2026"
    Quando abro a aba "Atléticas" da minha instituição "[Automação] Faculdade Eleições"
    E abro as votações da atlética "Atlética Automação"
    E começo a chapa "Chapa Renovação" de número "" na votação "Eleição da diretoria 2026" com a descrição ""
    E vinculo à chapa o perfil da outra pessoa para "Presidente"
    E salvo a chapa
    Então devo ver a outra pessoa como candidata com o perfil vinculado na chapa "Chapa Renovação"

  Cenário: Chapa sem nome não é enviada
    Dado que administro a instituição de ensino verificada "[Automação] Faculdade Eleições" com a atlética "Atlética Automação"
    E que a atlética tem a votação "Eleição da diretoria 2026"
    Quando abro a aba "Atléticas" da minha instituição "[Automação] Faculdade Eleições"
    E abro as votações da atlética "Atlética Automação"
    E começo a chapa "" de número "2" na votação "Eleição da diretoria 2026" com a descrição ""
    E tento salvar a chapa
    Então devo ver o erro da chapa "Informe o nome da chapa."
    E nenhuma chapa deve ter sido enviada

  Cenário: Candidato sem nome nem perfil não entra na chapa
    Dado que administro a instituição de ensino verificada "[Automação] Faculdade Eleições" com a atlética "Atlética Automação"
    E que a atlética tem a votação "Eleição da diretoria 2026"
    Quando abro a aba "Atléticas" da minha instituição "[Automação] Faculdade Eleições"
    E abro as votações da atlética "Atlética Automação"
    E começo a chapa "Chapa Renovação" de número "" na votação "Eleição da diretoria 2026" com a descrição ""
    E adiciono à chapa o candidato "" para "Presidente"
    Então devo ver o erro da chapa "Informe o nome do candidato ou vincule um perfil."

  Cenário: Remover uma chapa
    Dado que administro a instituição de ensino verificada "[Automação] Faculdade Eleições" com a atlética "Atlética Automação"
    E que a atlética tem a votação "Eleição da diretoria 2026" com as chapas "Chapa Renovação" e "Chapa Tradição"
    Quando abro a aba "Atléticas" da minha instituição "[Automação] Faculdade Eleições"
    E abro as votações da atlética "Atlética Automação"
    E removo a chapa "Chapa Tradição" da votação "Eleição da diretoria 2026"
    Então a votação "Eleição da diretoria 2026" não deve ter a chapa "Chapa Tradição"
    E devo ver na votação "Eleição da diretoria 2026" a chapa "Chapa Renovação" com ""

  # ---------- Abrir, votar e encerrar ----------
  @regressao
  Cenário: Abrir a votação
    Dado que administro a instituição de ensino verificada "[Automação] Faculdade Eleições" com a atlética "Atlética Automação"
    E que a atlética tem a votação "Eleição da diretoria 2026" com as chapas "Chapa Renovação" e "Chapa Tradição"
    Quando abro a aba "Atléticas" da minha instituição "[Automação] Faculdade Eleições"
    E abro as votações da atlética "Atlética Automação"
    E abro a votação "Eleição da diretoria 2026" para os eleitores
    Então devo ver a votação "Eleição da diretoria 2026" em "Aberta"
    E a votação "Eleição da diretoria 2026" deve ter o botão de encerrar
    E não devo ver o botão de votar na votação "Eleição da diretoria 2026"

  @regressao
  Cenário: Encerrar a votação mostra a chapa vencedora
    Dado que administro a instituição de ensino verificada "[Automação] Faculdade Eleições" com a atlética "Atlética Automação"
    E que a atlética tem a votação "Eleição da diretoria 2026" com as chapas "Chapa Renovação" e "Chapa Tradição"
    E que a votação "Eleição da diretoria 2026" está aberta
    E que a outra pessoa, vinculada à instituição, votou na "Chapa Renovação"
    Quando abro a aba "Atléticas" da minha instituição "[Automação] Faculdade Eleições"
    E abro as votações da atlética "Atlética Automação"
    Então devo ver na votação "Eleição da diretoria 2026" a chapa "Chapa Renovação" com "1 voto(s)"
    E devo ver na votação "Eleição da diretoria 2026" a chapa "Chapa Tradição" com "0 voto(s)"
    Quando encerro a votação "Eleição da diretoria 2026"
    Então devo ver a votação "Eleição da diretoria 2026" em "Encerrada"
    E devo ver na votação "Eleição da diretoria 2026" a chapa "Chapa Renovação" com "Vencedora"
    E a votação "Eleição da diretoria 2026" não deve ter mais opções de edição

  Cenário: Quem não é vinculado à instituição não vota
    Dado que outra pessoa administra a instituição de ensino verificada "[Automação] Faculdade Vizinha" com a atlética "Atlética Vizinha"
    E que a atlética da outra pessoa tem a votação aberta "Eleição aberta" com a chapa "Chapa Única"
    E que a atlética da outra pessoa tem a votação "Eleição futura" em rascunho
    Quando abro Instituições
    E abro a aba "Descobrir" das instituições
    E abro a página da instituição "[Automação] Faculdade Vizinha"
    E abro a aba "Atléticas" da página
    E abro as votações da atlética "Atlética Vizinha"
    Então a votação "Eleição aberta" deve mostrar "Você não pode votar porque seu perfil não tem uma atribuição vinculada a esta instituição."
    E não devo ver o botão de votar na votação "Eleição aberta"
    E a votação "Eleição aberta" não deve mostrar o resultado parcial
    E a votação "Eleição futura" deve mostrar "Esta votação ainda não foi aberta pelos administradores."
    E não devo ver as opções de gerenciar a votação "Eleição aberta"
