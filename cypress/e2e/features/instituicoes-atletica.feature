# language: pt
@logado @instituicoes
Funcionalidade: Atléticas da instituição de ensino
  Como quem administra a página de uma instituição de ensino
  Quero criar atléticas com gestores, publicações, organograma, arquivos e fotos
  Para cada atlética ter o seu espaço dentro da página da instituição

  Contexto:
    Dado que estou logado no HealphHub

  # ---------- Aba Atléticas ----------
  @regressao
  Cenário: Criar uma atlética
    Dado que administro a instituição de ensino "[Automação] Faculdade Atlética"
    Quando abro a aba "Atléticas" da minha instituição "[Automação] Faculdade Atlética"
    Então a aba Atléticas deve estar vazia
    Quando crio a atlética:
      | nome       | Atlética Automação         |
      | modalidade | Futebol                    |
      | descrição  | Time de futsal da medicina |
    Então devo ver a atlética "Atlética Automação" com "Futebol" e "Time de futsal da medicina"

  Cenário: Atlética sem nome não é criada
    Dado que administro a instituição de ensino "[Automação] Faculdade Atlética"
    Quando abro a aba "Atléticas" da minha instituição "[Automação] Faculdade Atlética"
    E tento criar uma atlética sem nome
    Então devo ver o erro da atlética "Informe o nome da atlética."
    E nenhuma atlética deve ter sido enviada

  Cenário: Editar uma atlética
    Dado que administro a instituição de ensino "[Automação] Faculdade Atlética"
    E que a minha instituição tem a atlética "Atlética Automação"
    Quando abro a aba "Atléticas" da minha instituição "[Automação] Faculdade Atlética"
    E edito a atlética "Atlética Automação":
      | nome       | Atlética Vôlei Automação |
      | modalidade | Vôlei                    |
    Então devo ver a atlética "Atlética Vôlei Automação" com "Vôlei" e ""
    E não devo ver a atlética "Atlética Automação"

  @regressao
  Cenário: Adicionar uma pessoa da plataforma como gestora da atlética
    Dado que existe outra pessoa na plataforma
    E que administro a instituição de ensino "[Automação] Faculdade Atlética"
    E que a minha instituição tem a atlética "Atlética Automação"
    Quando abro a aba "Atléticas" da minha instituição "[Automação] Faculdade Atlética"
    E adiciono a outra pessoa como gestora da atlética "Atlética Automação"
    Então a atlética "Atlética Automação" deve mostrar a outra pessoa como gestora

  Cenário: Excluir uma atlética
    Dado que administro a instituição de ensino "[Automação] Faculdade Atlética"
    E que a minha instituição tem a atlética "Atlética Automação"
    Quando abro a aba "Atléticas" da minha instituição "[Automação] Faculdade Atlética"
    E excluo a atlética "Atlética Automação"
    Então a aba Atléticas deve estar vazia

  # ---------- Janela da atlética ----------
  @regressao
  Cenário: Publicar no feed da atlética
    Dado que administro a instituição de ensino "[Automação] Faculdade Atlética"
    E que a minha instituição tem a atlética "Atlética Automação"
    Quando abro a aba "Atléticas" da minha instituição "[Automação] Faculdade Atlética"
    E abro a página da atlética "Atlética Automação"
    E publico no feed da atlética "Treino aberto na quadra 2 nesta sexta."
    Então devo ver no feed da atlética "Treino aberto na quadra 2 nesta sexta."

  Cenário: Montar o organograma da atlética
    Dado que administro a instituição de ensino "[Automação] Faculdade Atlética"
    E que a minha instituição tem a atlética "Atlética Automação"
    Quando abro a aba "Atléticas" da minha instituição "[Automação] Faculdade Atlética"
    E abro a página da atlética "Atlética Automação"
    E abro a aba "organograma" da atlética
    Então o organograma deve estar vazio
    Quando adiciono ao organograma o cargo "Presidente" ocupado por "Ana Automação"
    E adiciono ao organograma o cargo "Tesoureiro" que reporta a "Presidente"
    Então devo ver no organograma o cargo "Presidente" ocupado por "Ana Automação"
    E o cargo "Tesoureiro" deve aparecer abaixo de "Presidente"
    Quando excluo do organograma o cargo "Presidente"
    Então o organograma deve estar vazio

  @regressao
  Cenário: Enviar e remover um arquivo da atlética
    Dado que administro a instituição de ensino "[Automação] Faculdade Atlética"
    E que a minha instituição tem a atlética "Atlética Automação"
    Quando abro a aba "Atléticas" da minha instituição "[Automação] Faculdade Atlética"
    E abro a página da atlética "Atlética Automação"
    E abro a aba "arquivos" da atlética
    Então a atlética não deve ter arquivos
    Quando envio o arquivo "trabalho-teste.pdf" na atlética
    Então devo ver na atlética o arquivo "trabalho-teste.pdf" enviado por mim
    Quando removo da atlética o arquivo "trabalho-teste.pdf"
    Então a atlética não deve ter arquivos

  Cenário: Enviar e remover uma foto da atlética
    Dado que administro a instituição de ensino "[Automação] Faculdade Atlética"
    E que a minha instituição tem a atlética "Atlética Automação"
    Quando abro a aba "Atléticas" da minha instituição "[Automação] Faculdade Atlética"
    E abro a página da atlética "Atlética Automação"
    E abro a aba "fotos" da atlética
    Então a atlética não deve ter fotos
    Quando envio a foto "imagem-teste.png" na atlética
    Então devo ver 1 foto na atlética
    Quando removo a foto da atlética
    Então a atlética não deve ter fotos

  # ---------- Permissões ----------
  Cenário: Quem visita a página vê a atlética mas não gerencia
    Dado que outra pessoa administra a instituição de ensino "[Automação] Faculdade Vizinha" com a atlética "Atlética Vizinha"
    Quando abro Instituições
    E abro a aba "Descobrir" das instituições
    E abro a página da instituição "[Automação] Faculdade Vizinha"
    E abro a aba "Atléticas" da página
    Então não devo poder editar nem excluir a atlética "Atlética Vizinha"
    Quando abro a página da atlética "Atlética Vizinha"
    Então não devo poder gerenciar a página da atlética

  Cenário: Quem é gestor edita a atlética e o organograma, mas não a exclui
    Dado que outra pessoa administra a instituição de ensino "[Automação] Faculdade Vizinha" com a atlética "Atlética Vizinha", da qual sou gestor
    Quando abro Instituições
    E abro a aba "Descobrir" das instituições
    E abro a página da instituição "[Automação] Faculdade Vizinha"
    E abro a aba "Atléticas" da página
    Então devo poder editar mas não excluir a atlética "Atlética Vizinha"
    Quando abro a página da atlética "Atlética Vizinha"
    E abro a aba "organograma" da atlética
    E adiciono ao organograma o cargo "Diretor de Esportes" ocupado por "Bruno Automação"
    Então devo ver no organograma o cargo "Diretor de Esportes" ocupado por "Bruno Automação"

  @skip @bug-B-14
  Cenário: Excluir a atlética apaga também as publicações dela
    Dado que administro a instituição de ensino "[Automação] Faculdade Atlética"
    E que a minha instituição tem a atlética "Atlética Automação"
    E que publiquei no feed da atlética "Aviso que deve sumir junto com a atlética."
    Quando abro a aba "Atléticas" da minha instituição "[Automação] Faculdade Atlética"
    E excluo a atlética "Atlética Automação"
    Então a publicação da atlética não deve continuar no site
