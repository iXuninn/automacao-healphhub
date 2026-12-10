# language: pt
@logado @instituicoes
Funcionalidade: Listas e corpo clínico da página da instituição
  Como quem administra a página de uma instituição de saúde
  Quero cadastrar especialidades, convênios, corpo clínico, serviços, produtos, exames e rede credenciada
  Para os pacientes e profissionais saberem o que a instituição oferece

  Contexto:
    Dado que estou logado no HealphHub

  # ---------- Hospital: aba Atendimento ----------
  @regressao
  Cenário: Adicionar e remover uma especialidade do hospital
    Dado que administro a instituição "[Automação] Hospital Listas" do tipo "Hospital"
    Quando abro a aba "Atendimento" da minha instituição "[Automação] Hospital Listas"
    Então a lista "Especialidades" deve estar vazia
    Quando adiciono "Cardiologia" na lista "Especialidades"
    Então devo ver "Cardiologia" na lista "Especialidades"
    Quando removo "Cardiologia" da lista "Especialidades"
    Então a lista "Especialidades" deve estar vazia

  Cenário: Adicionar um convênio aceito
    Dado que administro a instituição "[Automação] Hospital Listas" do tipo "Hospital"
    Quando abro a aba "Atendimento" da minha instituição "[Automação] Hospital Listas"
    E adiciono "Unimed" na lista "Convênios aceitos"
    Então devo ver "Unimed" na lista "Convênios aceitos"
    E a lista "Especialidades" deve estar vazia

  Cenário: Item sem nome não é enviado
    Dado que administro a instituição "[Automação] Hospital Listas" do tipo "Hospital"
    Quando abro a aba "Atendimento" da minha instituição "[Automação] Hospital Listas"
    E tento adicionar um item sem nome na lista "Especialidades"
    Então nenhum item deve ter sido enviado
    E a lista "Especialidades" deve estar vazia

  @regressao
  Cenário: Adicionar e remover um profissional do corpo clínico
    Dado que administro a instituição verificada "[Automação] Hospital Listas"
    Quando abro a aba "Atendimento" da minha instituição "[Automação] Hospital Listas"
    Então o corpo clínico deve estar vazio
    Quando adiciono ao corpo clínico:
      | nome          | Dra. Ana Automação |
      | especialidade | Cardiologia        |
      | registro      | CRM-SP 123456      |
    Então devo ver no corpo clínico "Dra. Ana Automação" com "Cardiologia · CRM-SP 123456"
    E os campos do corpo clínico devem ficar limpos
    Quando removo "Dra. Ana Automação" do corpo clínico
    Então o corpo clínico deve estar vazio

  Cenário: Profissional sem nome não é enviado
    Dado que administro a instituição verificada "[Automação] Hospital Listas"
    Quando abro a aba "Atendimento" da minha instituição "[Automação] Hospital Listas"
    E tento adicionar ao corpo clínico um profissional sem nome, de "Cardiologia"
    Então nenhum profissional deve ter sido enviado
    E o corpo clínico deve estar vazio

  Cenário: Corpo clínico só é liberado depois que a página é verificada
    Dado que administro a instituição "[Automação] Hospital Listas" do tipo "Hospital"
    Quando abro a aba "Atendimento" da minha instituição "[Automação] Hospital Listas"
    E tento adicionar ao corpo clínico "Dra. Ana Automação"
    Então devo ver o aviso "Corpo clínico e vínculos de profissionais só ficam disponíveis depois que a página é verificada."
    E o corpo clínico deve estar vazio

  Cenário: Quem visita o hospital vê as listas mas não edita
    Dado que outra pessoa administra o hospital "[Automação] Hospital Vizinho" com a especialidade "Pediatria" e o profissional "Dr. Beto Automação"
    Quando abro Instituições
    E abro a aba "Descobrir" das instituições
    E abro a página da instituição "[Automação] Hospital Vizinho"
    E abro a aba "Atendimento" da página
    Então devo ver "Pediatria" na lista "Especialidades"
    E devo ver no corpo clínico "Dr. Beto Automação" com "Pediatria"
    E não devo poder editar a lista "Especialidades"
    E não devo poder editar a lista "Convênios aceitos"
    E não devo poder editar o corpo clínico

  # ---------- Outros tipos ----------
  Esquema do Cenário: <tipo> cadastra itens na aba <aba>
    Dado que administro a instituição "[Automação] <tipo> Listas" do tipo "<tipo>"
    Quando abro a aba "<aba>" da minha instituição "[Automação] <tipo> Listas"
    E adiciono "<item>" com a descrição "<descrição>" na lista "<lista>"
    Então devo ver "<item>" com a descrição "<descrição>" na lista "<lista>"
    Quando removo "<item>" da lista "<lista>"
    Então a lista "<lista>" deve estar vazia

    Exemplos:
      | tipo                       | aba              | lista             | item                  | descrição                |
      | Laboratório                | Exames           | Exames oferecidos | Hemograma completo    |                          |
      | Farmácia                   | Serviços         | Serviços          | Aplicação de vacina   | Com agendamento prévio.  |
      | Indústria farmacêutica     | Produtos         | Linha de produtos | Analgésicos           | Linha de uso hospitalar. |
      | Plano de saúde / Operadora | Rede Credenciada | Rede credenciada  | Hospital São Lucas    |                          |
