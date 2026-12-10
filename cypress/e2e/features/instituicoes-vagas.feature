# language: pt
@logado @instituicoes
Funcionalidade: Vagas na página da instituição
  Como quem administra a página de uma instituição verificada
  Quero publicar e gerenciar as vagas pela aba Vagas da página
  Para receber candidaturas e acompanhar os candidatos

  Contexto:
    Dado que estou logado no HealphHub

  Cenário: Página ainda não verificada não publica vagas pela página
    Dado que administro a instituição "[Automação] Hospital Vagas", ainda não verificada
    Quando abro a aba "Vagas" da minha instituição "[Automação] Hospital Vagas"
    Então devo ver na aba Vagas o aviso "Vagas ficam disponíveis depois que a página é verificada. Veja em Configurações → Verificação."
    E a aba Vagas deve mostrar que não há vagas

  @regressao
  Cenário: Publicar uma vaga pela aba Vagas da página
    Dado que administro a instituição verificada "[Automação] Hospital Vagas"
    Quando abro a aba "Vagas" da minha instituição "[Automação] Hospital Vagas"
    E publico pela página a vaga:
      | título           | Enfermeiro UTI                       |
      | descrição        | Plantão noturno na UTI adulto.       |
      | requisitos       | COREN ativo                          |
      | modalidade       | Presencial                           |
      | tipo de contrato | CLT                                  |
    Então devo ver na página a vaga "Enfermeiro UTI" "Aberta" com "Plantão noturno na UTI adulto. | Requisitos: COREN ativo | Presencial • CLT | 0 candidato(s)"

  Cenário: Vaga sem título não é enviada pela página
    Dado que administro a instituição verificada "[Automação] Hospital Vagas"
    Quando abro a aba "Vagas" da minha instituição "[Automação] Hospital Vagas"
    E tento publicar pela página a vaga sem título
    Então devo ver o erro da vaga "Informe o título da vaga."
    E nenhuma vaga deve ter sido enviada

  Cenário: Editar uma vaga pela página
    Dado que administro a instituição verificada "[Automação] Hospital Vagas"
    E que publiquei na minha instituição a vaga "Técnico de Enfermagem"
    Quando abro a aba "Vagas" da minha instituição "[Automação] Hospital Vagas"
    E edito pela página a vaga "Técnico de Enfermagem":
      | título           | Técnico de Enfermagem Noturno |
      | tipo de contrato | PJ                            |
    Então devo ver na página a vaga "Técnico de Enfermagem Noturno" "Aberta" com "Presencial • PJ"

  Cenário: Fechar e reabrir uma vaga pela página
    Dado que administro a instituição verificada "[Automação] Hospital Vagas"
    E que publiquei na minha instituição a vaga "Técnico de Enfermagem"
    Quando abro a aba "Vagas" da minha instituição "[Automação] Hospital Vagas"
    E fecho pela página a vaga "Técnico de Enfermagem"
    Então devo ver na página a vaga "Técnico de Enfermagem" "Fechada" com ""
    Quando reabro pela página a vaga "Técnico de Enfermagem"
    Então devo ver na página a vaga "Técnico de Enfermagem" "Aberta" com ""

  Cenário: Excluir uma vaga pela página
    Dado que administro a instituição verificada "[Automação] Hospital Vagas"
    E que publiquei na minha instituição a vaga "Técnico de Enfermagem"
    Quando abro a aba "Vagas" da minha instituição "[Automação] Hospital Vagas"
    E excluo pela página a vaga "Técnico de Enfermagem"
    Então a aba Vagas deve mostrar que não há vagas

  # ---------- Candidatos ----------
  @regressao
  Cenário: Ver os candidatos da vaga e mudar o status
    Dado que administro a instituição verificada "[Automação] Hospital Vagas"
    E que publiquei na minha instituição a vaga "Técnico de Enfermagem"
    E que outra pessoa se candidatou à minha vaga "Técnico de Enfermagem" com a mensagem "Tenho 3 anos de experiência."
    Quando abro a aba "Vagas" da minha instituição "[Automação] Hospital Vagas"
    Então a vaga "Técnico de Enfermagem" deve mostrar "1 candidato(s)" na página
    Quando abro pela página os candidatos da vaga "Técnico de Enfermagem"
    Então devo ver a outra pessoa entre os candidatos com a mensagem "Tenho 3 anos de experiência." e o status "Pendente"
    Quando mudo pela página o status da outra pessoa para "Em análise"
    Então essa pessoa deve ver a candidatura à vaga "Técnico de Enfermagem" como "Em análise"

  Cenário: Vaga ainda sem candidatos
    Dado que administro a instituição verificada "[Automação] Hospital Vagas"
    E que publiquei na minha instituição a vaga "Técnico de Enfermagem"
    Quando abro a aba "Vagas" da minha instituição "[Automação] Hospital Vagas"
    E abro pela página os candidatos da vaga "Técnico de Enfermagem"
    Então a lista de candidatos da vaga "Técnico de Enfermagem" deve mostrar "Nenhuma candidatura recebida ainda."

  # ---------- Candidatar-se pela página de outra instituição ----------
  @regressao
  Cenário: Candidatar-se a uma vaga pela página da instituição
    Dado que o hospital "[Automação] Hospital Vizinho" publicou a vaga "Fisioterapeuta"
    Quando abro Instituições
    E abro a aba "Descobrir" das instituições
    E abro a página da instituição "[Automação] Hospital Vizinho"
    E abro a aba "Vagas" da página
    E me candidato pela página à vaga "Fisioterapeuta" com a mensagem "Disponível para plantões."
    Então a vaga "Fisioterapeuta" deve mostrar na página a candidatura enviada como "Pendente"
    E o hospital deve receber minha candidatura à vaga "Fisioterapeuta" com a mensagem "Disponível para plantões."

  Cenário: Desistir na caixa da mensagem não envia a candidatura
    Dado que o hospital "[Automação] Hospital Vizinho" publicou a vaga "Fisioterapeuta"
    Quando abro Instituições
    E abro a aba "Descobrir" das instituições
    E abro a página da instituição "[Automação] Hospital Vizinho"
    E abro a aba "Vagas" da página
    E desisto de me candidatar pela página à vaga "Fisioterapeuta"
    Então nenhuma candidatura deve ter sido enviada pela página

  # ---------- Papéis da equipe ----------
  Cenário: Recrutador da equipe gerencia as vagas da página
    Dado que entrei como "Recrutador" na equipe do hospital verificado "[Automação] Hospital Vizinho" de outra pessoa, que publicou a vaga "Fisioterapeuta"
    Quando abro a aba "Vagas" da minha instituição "[Automação] Hospital Vizinho"
    Então devo poder gerenciar na página a vaga "Fisioterapeuta"

  Cenário: Editor da equipe não gerencia as vagas da página
    Dado que entrei como "Editor" na equipe do hospital verificado "[Automação] Hospital Vizinho" de outra pessoa, que publicou a vaga "Fisioterapeuta"
    Quando abro a aba "Vagas" da minha instituição "[Automação] Hospital Vizinho"
    Então não devo poder gerenciar na página a vaga "Fisioterapeuta"
