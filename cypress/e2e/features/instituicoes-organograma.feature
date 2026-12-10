# language: pt
@logado @instituicoes
Funcionalidade: Organograma da instituição
  Como quem administra a página de uma instituição
  Quero montar o organograma com cargos, pessoas e a quem cada cargo responde
  Para mostrar a estrutura da instituição a quem visita a página

  Contexto:
    Dado que estou logado no HealphHub

  @regressao
  Cenário: Adicionar um cargo com a pessoa que o ocupa
    Dado que administro a instituição "[Automação] Hospital Organograma" do tipo "Hospital"
    Quando abro a aba "Organograma" da minha instituição "[Automação] Hospital Organograma"
    Então o organograma deve estar vazio
    Quando adiciono ao organograma o cargo "Diretor Geral" ocupado por "Dra. Clara Automação"
    Então devo ver no organograma o cargo "Diretor Geral" ocupado por "Dra. Clara Automação"
    E o cargo "Diretor Geral" deve estar no topo do organograma

  Cenário: Cargo sem nome não é enviado
    Dado que administro a instituição "[Automação] Hospital Organograma" do tipo "Hospital"
    Quando abro a aba "Organograma" da minha instituição "[Automação] Hospital Organograma"
    E tento adicionar ao organograma um cargo sem nome, ocupado por "Dra. Clara Automação"
    Então devo ver o erro do cargo "Informe o cargo."
    E nenhum cargo deve ter sido enviado

  @regressao
  Cenário: Um cargo subordinado aparece dentro do cargo superior
    Dado que administro a instituição "[Automação] Hospital Organograma" do tipo "Hospital"
    E que o organograma da minha instituição tem o cargo "Diretor Geral"
    Quando abro a aba "Organograma" da minha instituição "[Automação] Hospital Organograma"
    E adiciono ao organograma o cargo "Diretor Clínico" que reporta a "Diretor Geral"
    Então o cargo "Diretor Clínico" deve aparecer abaixo de "Diretor Geral"

  Cenário: Editar um cargo
    Dado que administro a instituição "[Automação] Hospital Organograma" do tipo "Hospital"
    E que o organograma da minha instituição tem o cargo "Diretor Geral"
    Quando abro a aba "Organograma" da minha instituição "[Automação] Hospital Organograma"
    E edito o cargo "Diretor Geral" para "Diretora Executiva" ocupado por "Dra. Clara Automação"
    Então devo ver no organograma o cargo "Diretora Executiva" ocupado por "Dra. Clara Automação"
    E não devo ver no organograma o cargo "Diretor Geral"

  Cenário: Vincular o perfil de uma pessoa da plataforma a um cargo
    Dado que existe outra pessoa na plataforma
    E que administro a instituição "[Automação] Hospital Organograma" do tipo "Hospital"
    Quando abro a aba "Organograma" da minha instituição "[Automação] Hospital Organograma"
    E adiciono ao organograma o cargo "Coordenadora de Enfermagem" com o perfil da outra pessoa
    Então devo ver a outra pessoa no cargo "Coordenadora de Enfermagem"

  @regressao
  Cenário: Excluir um cargo remove também os subordinados
    Dado que administro a instituição "[Automação] Hospital Organograma" do tipo "Hospital"
    E que o organograma da minha instituição tem o cargo "Diretor Geral"
    E que o cargo "Diretor Clínico" reporta a "Diretor Geral"
    Quando abro a aba "Organograma" da minha instituição "[Automação] Hospital Organograma"
    E excluo do organograma o cargo "Diretor Geral"
    Então o organograma deve estar vazio
    E o organograma da minha instituição não deve ter nenhum cargo

  Cenário: Um cargo não pode reportar a si mesmo nem a um subordinado
    Dado que administro a instituição "[Automação] Hospital Organograma" do tipo "Hospital"
    E que o organograma da minha instituição tem o cargo "Diretor Geral"
    E que o cargo "Diretor Clínico" reporta a "Diretor Geral"
    E que o cargo "Chefe da UTI" reporta a "Diretor Clínico"
    E que o organograma da minha instituição tem o cargo "Conselho"
    Quando abro a aba "Organograma" da minha instituição "[Automação] Hospital Organograma"
    E abro a edição do cargo "Diretor Clínico"
    Então as opções de "Reporta a" devem ser "Diretor Geral" e "Conselho"

  Cenário: Quem visita a página vê o organograma mas não edita
    Dado que outra pessoa administra o hospital "[Automação] Hospital Vizinho" com o cargo "Diretor Geral" ocupado por "Dr. Beto Automação"
    Quando abro Instituições
    E abro a aba "Descobrir" das instituições
    E abro a página da instituição "[Automação] Hospital Vizinho"
    E abro a aba "Organograma" da página
    Então devo ver no organograma o cargo "Diretor Geral" ocupado por "Dr. Beto Automação"
    E não devo poder editar o organograma
