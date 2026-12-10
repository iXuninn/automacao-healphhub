# language: pt

@logado @perfil
Funcionalidade: Detalhes do perfil
  Como profissional da saúde logado
  Quero completar meu perfil com formação, experiência e outros dados
  Para mostrar minha trajetória e gerar meu currículo

  Contexto:
    Dado que estou logado no HealphHub
    E abro meu perfil

  # ---------- Campos com regra ----------
  Cenário: Número do conselho aceita só números (registro no Brasil)
    Quando abro a edição do perfil
    E digito "12a3.4-b5" no número do conselho
    Então o número do conselho deve ficar "12345"
    E fecho a edição do perfil sem salvar

  # A consulta ao ViaCEP é simulada (nada sai para a internet)
  Cenário: CEP preenche a cidade automaticamente
    Quando abro a edição do perfil
    E digito o CEP "01310100" de "São Paulo - SP"
    Então o CEP deve ficar "01310-100"
    E a cidade deve ser preenchida com "São Paulo - SP"
    E fecho a edição do perfil sem salvar

  Cenário: CEP inexistente avisa e não muda a cidade
    Quando abro a edição do perfil
    E digito o CEP inexistente "99999999"
    Então devo ver o aviso "CEP não encontrado."
    E a cidade não deve mudar
    E fecho a edição do perfil sem salvar

  # ---------- Listas (o item é removido no próprio cenário) ----------
  Esquema do Cenário: Adicionar e remover <tipo> do perfil
    Quando abro a edição do perfil
    E adiciono "<tipo>" ao perfil
    E salvo o perfil
    Então o item "<tipo>" deve aparecer no perfil
    Quando abro a edição do perfil
    E removo "<tipo>" do perfil
    E salvo o perfil
    Então o item "<tipo>" não deve aparecer no perfil

    @regressao
    Exemplos: Principal
      | tipo     |
      | Formação |

    Exemplos: Demais
      | tipo        |
      | Experiência |
      | Curso       |
      | Idioma      |
      | Competência |
      | Rede social |

  # ---------- Currículo ----------
  @regressao
  Cenário: Ver o currículo gerado pelo perfil
    Quando abro meu currículo
    Então devo ver meu currículo com meu nome
    Quando volto do currículo para o perfil
    Então devo ver a página do meu perfil

  # ---------- Livros/Artigos ----------
  Cenário: Adicionar e remover um livro da lista de leitura
    Quando abro a aba "Livros/Artigos" do perfil
    E adiciono um livro à minha lista de leitura
    Então o livro deve aparecer na lista de leitura
    Quando removo esse livro da lista de leitura
    Então o livro não deve aparecer na lista de leitura

  Cenário: Exigir o título ao adicionar um livro
    Quando abro a aba "Livros/Artigos" do perfil
    E tento adicionar um livro sem título
    Então devo ver o aviso "Informe o título do livro ou artigo."
    E nenhum livro deve ser enviado

  # ---------- Fotos ----------
  Cenário: Aba Fotos mostra as imagens publicadas
    Dado que publiquei uma foto
    Quando abro a aba "Fotos" do perfil
    Então devo ver a foto publicada na aba Fotos
