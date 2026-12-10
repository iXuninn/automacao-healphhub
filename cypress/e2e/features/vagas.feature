# language: pt

@logado @vagas
Funcionalidade: Vagas
  Como profissional da saúde logado
  Quero encontrar vagas, me candidatar e acompanhar minhas candidaturas
  E, como instituição, publicar e gerenciar as minhas vagas

  # Só instituição VERIFICADA publica vaga, e a verificação real depende de análise humana. Nos testes,
  # a "recrutadora" (conta descartável) recebe pelo banco LOCAL a permissão de admin da plataforma só
  # para verificar e, no fim, apagar as instituições de teste pelo próprio site. Toda instituição dos
  # testes começa com "[Automação]": no fim do cenário ela é apagada com as vagas e candidaturas. A
  # recrutadora é a mesma em toda a feature e apaga a própria conta no fim. Nada disso roda fora do
  # ambiente local.

  Contexto:
    Dado que estou logado no HealphHub

  # ---------- Mural ----------
  @regressao
  Cenário: Ver uma vaga aberta no mural
    Dado que o hospital "[Automação] Hospital Vida" publicou as vagas:
      | título                | tipo    | modalidade |
      | Plantão na UTI adulto | Plantão | Presencial |
    Quando abro a tela de Vagas
    Então devo ver a vaga "Plantão na UTI adulto" do hospital "[Automação] Hospital Vida" com "Presencial • Plantão"
    E a vaga "Plantão na UTI adulto" deve mostrar "A combinar"
    E a vaga "Plantão na UTI adulto" deve mostrar "Candidatar-se"

  Esquema do Cenário: Filtrar as vagas pela categoria <categoria>
    Dado que o hospital "[Automação] Hospital Vida" publicou as vagas:
      | título                             | tipo       | modalidade |
      | Plantão na UTI adulto              | Plantão    | Presencial |
      | Residência em pediatria            | Residência | Presencial |
      | Enfermeiro para o centro cirúrgico | CLT        | Presencial |
    Quando abro a tela de Vagas
    E filtro as vagas pela categoria "<categoria>"
    Então devo ver só as vagas "<vagas>"

    Exemplos:
      | categoria               | vagas                                                                                  |
      | Plantões                | Plantão na UTI adulto                                                                  |
      | Estágios & Residência   | Residência em pediatria                                                                |
      | Emprego / Corpo Clínico | Enfermeiro para o centro cirúrgico                                                     |
      | Todas as Vagas          | Plantão na UTI adulto \| Residência em pediatria \| Enfermeiro para o centro cirúrgico |

  Esquema do Cenário: Buscar vagas por "<busca>"
    Dado que o hospital "[Automação] Hospital Vida" publicou as vagas:
      | título                      | tipo       | modalidade |
      | Plantão na UTI adulto       | Plantão    | Presencial |
      | Residência em pediatria     | Residência | Híbrido    |
      | Teleconsulta em cardiologia | CLT        | Remoto     |
    Quando abro a tela de Vagas
    E busco vagas por "<busca>"
    Então devo ver só as vagas "<vagas>"

    Exemplos:
      | busca     | vagas                       |
      | pediatria | Residência em pediatria     |
      | remoto    | Teleconsulta em cardiologia |

  # Bug B-07: o campo diz "Buscar hospital, universidade ou cidade...", mas a busca só olha o título
  # da vaga e a modalidade. Buscar pelo nome do hospital não acha nenhuma vaga dele.
  @skip @bug-B-07
  Cenário: Buscar vagas pelo nome do hospital
    Dado que o hospital "[Automação] Hospital Vida" publicou as vagas:
      | título                  | tipo       | modalidade |
      | Plantão na UTI adulto   | Plantão    | Presencial |
      | Residência em pediatria | Residência | Presencial |
    Quando abro a tela de Vagas
    E busco vagas por "Hospital Vida"
    Então devo ver só as vagas "Plantão na UTI adulto | Residência em pediatria"

  Cenário: Filtrar as vagas pela profissão
    Dado que o hospital "[Automação] Hospital Vida" publicou as vagas:
      | título                       | tipo | modalidade | profissão     |
      | Clínico geral para o PA      | CLT  | Presencial | Médico(a)     |
      | Enfermeiro para a emergência | CLT  | Presencial | Enfermeiro(a) |
      | Recepção do ambulatório      | CLT  | Presencial |               |
    Quando abro a tela de Vagas
    E filtro as vagas pela profissão "Enfermeiro(a)"
    Então devo ver só as vagas "Enfermeiro para a emergência | Recepção do ambulatório"

  # ---------- Candidatura ----------
  @regressao
  Cenário: Candidatar-se a uma vaga com uma mensagem
    Dado que o hospital "[Automação] Hospital Vida" publicou a vaga "Plantão na UTI adulto"
    Quando abro a tela de Vagas
    E me candidato à vaga "Plantão na UTI adulto" com a mensagem "Tenho 5 anos de experiência em UTI."
    Então devo ver a confirmação da candidatura
    Quando fecho a confirmação da candidatura
    Então a vaga "Plantão na UTI adulto" deve mostrar que já me candidatei
    E o hospital deve receber minha candidatura à vaga "Plantão na UTI adulto" com a mensagem "Tenho 5 anos de experiência em UTI."

  # Bug B-09: a janela pede nome, e-mail, telefone, CRM, currículo e autorização, mas só a mensagem
  # é enviada ao site. O currículo anexado nunca chega à instituição.
  @skip @bug-B-09
  Cenário: Candidatar-se anexando o currículo
    Dado que o hospital "[Automação] Hospital Vida" publicou a vaga "Plantão na UTI adulto"
    Quando abro a tela de Vagas
    E me candidato à vaga "Plantão na UTI adulto" anexando o currículo "trabalho-teste.pdf"
    Então a candidatura enviada deve levar o currículo "trabalho-teste.pdf"

  Cenário: Não dá para se candidatar a uma vaga que acabou de ser fechada
    Dado que o hospital "[Automação] Hospital Vida" publicou a vaga "Plantão na UTI adulto"
    Quando abro a tela de Vagas
    E o hospital fecha a vaga "Plantão na UTI adulto"
    E tento me candidatar à vaga "Plantão na UTI adulto"
    Então devo ver o erro da candidatura "Esta vaga não está mais recebendo candidaturas."

  # ---------- Minhas candidaturas ----------
  @regressao
  Cenário: Acompanhar minhas candidaturas
    Dado que o hospital "[Automação] Hospital Vida" publicou a vaga "Plantão na UTI adulto"
    E que me candidatei à vaga "Plantão na UTI adulto" com a mensagem "Tenho disponibilidade aos finais de semana."
    Quando abro minhas candidaturas na tela de Vagas
    Então devo ver minha candidatura à vaga "Plantão na UTI adulto" com o status "Pendente"
    E minha candidatura à vaga "Plantão na UTI adulto" deve mostrar "Tenho disponibilidade aos finais de semana."

  @regressao
  Cenário: Retirar uma candidatura
    Dado que o hospital "[Automação] Hospital Vida" publicou a vaga "Plantão na UTI adulto"
    E que me candidatei à vaga "Plantão na UTI adulto" com a mensagem "Tenho interesse na vaga."
    Quando abro minhas candidaturas na tela de Vagas
    E retiro minha candidatura à vaga "Plantão na UTI adulto"
    Então devo ver o aviso "Candidatura retirada."
    E não devo ter nenhuma candidatura

  Cenário: Candidatura aprovada não pode ser retirada
    Dado que o hospital "[Automação] Hospital Vida" publicou a vaga "Plantão na UTI adulto"
    E que me candidatei à vaga "Plantão na UTI adulto" com a mensagem "Tenho interesse na vaga."
    E que o hospital marcou minha candidatura à vaga "Plantão na UTI adulto" como "Aprovado"
    Quando abro minhas candidaturas na tela de Vagas
    Então devo ver minha candidatura à vaga "Plantão na UTI adulto" com o status "Aprovado"
    E não devo poder retirar a candidatura à vaga "Plantão na UTI adulto"

  Cenário: Candidatura em vaga fechada aparece como encerrada
    Dado que o hospital "[Automação] Hospital Vida" publicou a vaga "Plantão na UTI adulto"
    E que me candidatei à vaga "Plantão na UTI adulto" com a mensagem "Tenho interesse na vaga."
    E que o hospital fechou a vaga "Plantão na UTI adulto"
    Quando abro minhas candidaturas na tela de Vagas
    Então devo ver minha candidatura à vaga "Plantão na UTI adulto" com o status "Pendente"
    E minha candidatura à vaga "Plantão na UTI adulto" deve mostrar "Vaga encerrada"

  # ---------- Publicar vagas ----------
  Cenário: Sem instituição, a tela de Vagas convida a criar uma
    Quando abro a tela de Vagas
    Então devo ver o convite "É uma instituição? Crie a página dela para publicar vagas"
    E não devo ver o botão "Publicar vaga"
    E não devo ver o botão "Gerenciar vagas"

  Cenário: Instituição ainda não verificada não publica vagas
    Dado que administro a instituição "[Automação] Clínica Bem Estar", ainda não verificada
    Quando abro a tela de Vagas
    Então devo ver o convite "Verifique a página [Automação] Clínica Bem Estar para publicar vagas"
    E devo ver o botão "Gerenciar vagas"
    E não devo ver o botão "Publicar vaga"

  @regressao
  Cenário: Publicar uma vaga pela tela de Vagas
    Dado que administro a instituição verificada "[Automação] Clínica Bem Estar"
    Quando abro a tela de Vagas
    Então devo ver o botão "Publicar vaga"
    E não devo ver o convite para publicar vagas
    Quando publico pela tela de Vagas a vaga:
      | título           | Fisioterapeuta para reabilitação |
      | descrição        | Atendimento ambulatorial.        |
      | modalidade       | Presencial                       |
      | tipo de contrato | CLT                              |
      | salário mínimo   | 4000                             |
      | salário máximo   | 6000                             |
      | período          | por mês                          |
    Então a janela da vaga deve fechar
    E devo ver a vaga "Fisioterapeuta para reabilitação" do hospital "[Automação] Clínica Bem Estar" com "Presencial • CLT"
    E a vaga "Fisioterapeuta para reabilitação" deve mostrar "/mês"
    E a vaga deve ter sido enviada com:
      | título           | Fisioterapeuta para reabilitação |
      | modalidade       | Presencial                       |
      | tipo de contrato | CLT                              |
      | salário mínimo   | 4000                             |
      | salário máximo   | 6000                             |
      | período          | mes                              |

  Cenário: Não publicar uma vaga sem título
    Dado que administro a instituição verificada "[Automação] Clínica Bem Estar"
    Quando abro a tela de Vagas
    E tento publicar pela tela de Vagas a vaga:
      | descrição        | Vaga sem título. |
      | tipo de contrato | CLT              |
    Então devo ver o erro da vaga "Informe o título da vaga."
    E nenhuma vaga deve ter sido enviada

  Cenário: Não publicar uma vaga com salário mínimo maior que o máximo
    Dado que administro a instituição verificada "[Automação] Clínica Bem Estar"
    Quando abro a tela de Vagas
    E tento publicar pela tela de Vagas a vaga:
      | título         | Fisioterapeuta para reabilitação |
      | salário mínimo | 9000                             |
      | salário máximo | 5000                             |
    Então devo ver o erro da vaga "O valor mínimo não pode ser maior que o máximo."
    E nenhuma vaga deve ter sido enviada

  Cenário: No plano grátis cabem até 3 vagas abertas
    Dado que administro a instituição verificada "[Automação] Clínica Bem Estar"
    E que publiquei na minha instituição as vagas:
      | título                  |
      | Primeira vaga da clínica |
      | Segunda vaga da clínica  |
      | Terceira vaga da clínica |
    Quando abro a tela de Vagas
    E tento publicar pela tela de Vagas a vaga "Quarta vaga da clínica"
    Então devo ver o erro da vaga "No plano grátis cabem até 3 vagas abertas ao mesmo tempo."

  Cenário: Não dá para se candidatar à vaga da própria instituição
    Dado que administro a instituição verificada "[Automação] Clínica Bem Estar"
    E que publiquei na minha instituição a vaga "Vaga da minha clínica"
    Quando abro a tela de Vagas
    E tento me candidatar à vaga "Vaga da minha clínica"
    Então devo ver o erro da candidatura "Administradores da instituição não podem se candidatar às próprias vagas."

  # ---------- Gerenciar vagas ----------
  @regressao
  Cenário: Ver as vagas da minha instituição em Gerenciar vagas
    Dado que administro a instituição verificada "[Automação] Clínica Bem Estar"
    E que publiquei na minha instituição a vaga "Fisioterapeuta para reabilitação"
    Quando abro Gerenciar vagas
    Então devo ver na gestão a vaga "Fisioterapeuta para reabilitação" com "Aberta"
    E devo ver na gestão a vaga "Fisioterapeuta para reabilitação" com "[Automação] Clínica Bem Estar"
    E devo ver na gestão a vaga "Fisioterapeuta para reabilitação" com "0 candidato(s)"

  Cenário: Editar uma vaga
    Dado que administro a instituição verificada "[Automação] Clínica Bem Estar"
    E que publiquei na minha instituição a vaga "Fisioterapeuta para reabilitação"
    Quando abro Gerenciar vagas
    E edito na gestão a vaga "Fisioterapeuta para reabilitação":
      | título     | Fisioterapeuta respiratório |
      | modalidade | Híbrido                     |
    Então a janela da vaga deve fechar
    E devo ver na gestão a vaga "Fisioterapeuta respiratório" com "Híbrido • CLT"
    E a vaga "Fisioterapeuta para reabilitação" não deve aparecer na gestão

  @regressao
  Cenário: Fechar e reabrir uma vaga
    Dado que administro a instituição verificada "[Automação] Clínica Bem Estar"
    E que publiquei na minha instituição a vaga "Fisioterapeuta para reabilitação"
    Quando abro Gerenciar vagas
    E fecho a vaga "Fisioterapeuta para reabilitação" na gestão
    Então devo ver o aviso "Vaga fechada. Ela não recebe mais candidaturas."
    E devo ver na gestão a vaga "Fisioterapeuta para reabilitação" com "Fechada"
    Quando filtro a gestão pelas vagas "Abertas"
    Então a vaga "Fisioterapeuta para reabilitação" não deve aparecer na gestão
    Quando filtro a gestão pelas vagas "Fechadas"
    E reabro a vaga "Fisioterapeuta para reabilitação" na gestão
    Então devo ver o aviso "Vaga reaberta."
    E a gestão deve mostrar "Nenhuma vaga com esse filtro."
    Quando filtro a gestão pelas vagas "Todas"
    Então devo ver na gestão a vaga "Fisioterapeuta para reabilitação" com "Aberta"

  Cenário: Excluir uma vaga
    Dado que administro a instituição verificada "[Automação] Clínica Bem Estar"
    E que publiquei na minha instituição a vaga "Fisioterapeuta para reabilitação"
    Quando abro Gerenciar vagas
    E excluo na gestão a vaga "Fisioterapeuta para reabilitação"
    Então devo ver o aviso "Vaga excluída."
    E a gestão deve mostrar "Nenhuma vaga publicada ainda."

  @regressao
  Cenário: Ver os candidatos e mudar o status da candidatura
    Dado que administro a instituição verificada "[Automação] Clínica Bem Estar"
    E que publiquei na minha instituição a vaga "Fisioterapeuta para reabilitação"
    E que outra pessoa se candidatou à minha vaga "Fisioterapeuta para reabilitação" com a mensagem "Quero muito trabalhar com vocês."
    Quando abro Gerenciar vagas
    Então devo ver na gestão a vaga "Fisioterapeuta para reabilitação" com "1 candidato(s) (1 pendente(s))"
    Quando abro os candidatos da vaga "Fisioterapeuta para reabilitação"
    Então devo ver essa pessoa entre os candidatos com a mensagem "Quero muito trabalhar com vocês."
    Quando mudo o status dessa pessoa para "Em análise"
    Então essa pessoa deve ver a candidatura à vaga "Fisioterapeuta para reabilitação" como "Em análise"
