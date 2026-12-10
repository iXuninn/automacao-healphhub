# language: pt

@logado @instituicoes
Funcionalidade: Instituições
  Como profissional da saúde logado
  Quero encontrar, seguir e criar páginas de instituições
  Para acompanhar hospitais, clínicas e faculdades e representar a minha instituição

  # Toda instituição dos testes começa com "[Automação]". As de "outra pessoa" são criadas por uma
  # conta descartável. Antes e depois de cada cenário, essa conta (admin da plataforma só durante a
  # limpeza, pelo banco LOCAL) apaga pelo próprio site todas as instituições "[Automação]", com
  # seguidores, publicações e o resto. Nada disso roda fora do ambiente local.

  Contexto:
    Dado que estou logado no HealphHub

  # ---------- Diretório ----------
  @regressao
  Cenário: Ver uma instituição no Descobrir
    Dado que existe a instituição "[Automação] Hospital Vida" do tipo "Hospital"
    Quando abro Instituições
    E abro a aba "Descobrir" das instituições
    Então devo ver no Descobrir a instituição "[Automação] Hospital Vida" com "Instituição de saúde"
    E devo ver no Descobrir a instituição "[Automação] Hospital Vida" com "Verificação pendente"
    E devo ver no Descobrir a instituição "[Automação] Hospital Vida" com "Seguir"

  Esquema do Cenário: Filtrar as instituições pela categoria <categoria>
    Dado que existem as instituições:
      | nome                        | tipo            |
      | [Automação] Hospital Vida   | Hospital        |
      | [Automação] Faculdade Saber | Ensino superior |
    Quando abro Instituições
    E abro a aba "Descobrir" das instituições
    E filtro as instituições pela categoria "<categoria>"
    Então devo ver no Descobrir só as instituições "<instituições>"

    Exemplos:
      | categoria | instituições                                            |
      | Saúde     | [Automação] Hospital Vida                               |
      | Ensino    | [Automação] Faculdade Saber                             |
      | Todas     | [Automação] Hospital Vida \| [Automação] Faculdade Saber |

  Cenário: Pesquisar instituições pelo nome
    Dado que existem as instituições:
      | nome                        | tipo            |
      | [Automação] Hospital Vida   | Hospital        |
      | [Automação] Faculdade Saber | Ensino superior |
    Quando abro Instituições
    E abro a aba "Descobrir" das instituições
    E pesquiso instituições por "faculdade saber"
    Então devo ver no Descobrir só as instituições "[Automação] Faculdade Saber"

  # ---------- Seguir ----------
  @regressao
  Cenário: Seguir uma instituição pelo Descobrir
    Dado que existe a instituição "[Automação] Hospital Vida" do tipo "Hospital"
    Quando abro Instituições
    E abro a aba "Descobrir" das instituições
    E sigo a instituição "[Automação] Hospital Vida" pelo Descobrir
    Então a instituição "[Automação] Hospital Vida" não deve aparecer no Descobrir
    E devo ver a instituição "[Automação] Hospital Vida" em "Você segue"

  Cenário: Seguir e deixar de seguir pela página da instituição
    Dado que existe a instituição "[Automação] Hospital Vida" do tipo "Hospital"
    Quando abro Instituições
    E abro a aba "Descobrir" das instituições
    E abro a página da instituição "[Automação] Hospital Vida"
    Então o botão de seguir deve mostrar "Seguir" e "0 seguidores"
    Quando clico em "Seguir" na página da instituição
    Então o botão de seguir deve mostrar "Seguindo" e "1 seguidor"
    Quando clico em "Seguindo" na página da instituição
    Então o botão de seguir deve mostrar "Seguir" e "0 seguidores"

  # ---------- Criar instituição ----------
  @regressao
  Cenário: Criar uma instituição
    Quando abro Instituições
    E crio a instituição:
      | nome      | [Automação] Clínica Bem Estar           |
      | tipo      | Clínica                                 |
      | porte     | 11-50 funcionários                      |
      | site      | https://exemplo.com                     |
      | descrição | Clínica criada pelos testes automáticos. |
    Então devo estar na página da instituição "[Automação] Clínica Bem Estar"
    E a página da instituição deve mostrar "Instituição de saúde"
    E a página da instituição deve mostrar "Verificação pendente"
    E a página da instituição deve mostrar "11-50 funcionários"
    E a página da instituição deve mostrar "Clínica criada pelos testes automáticos."
    E devo ver as opções de quem administra a página
    Quando abro Instituições
    Então devo ver a instituição "[Automação] Clínica Bem Estar" em "Você administra"

  Esquema do Cenário: Não criar instituição <caso>
    Quando abro Instituições
    E tento criar a instituição:
      | nome | <nome> |
      | tipo | <tipo> |
      | cnpj | <cnpj> |
    Então devo ver o erro da criação "<erro>"
    E nenhuma instituição deve ter sido enviada

    Exemplos:
      | caso         | nome                          | tipo    | cnpj               | erro                                     |
      | sem nome     |                               | Clínica |                    | Preencha o nome e o tipo da instituição. |
      | sem tipo     | [Automação] Clínica Bem Estar |         |                    | Preencha o nome e o tipo da instituição. |
      | CNPJ inválido | [Automação] Clínica Bem Estar | Clínica | 11.111.111/1111-11 | CNPJ inválido.                           |

  Cenário: Não criar instituição sem declarar que sou o representante
    Quando abro Instituições
    E tento criar a instituição sem declarar que sou o representante:
      | nome | [Automação] Clínica Bem Estar |
      | tipo | Clínica                       |
    Então devo ver o erro da criação "É necessário declarar que você é o representante oficial da instituição."
    E nenhuma instituição deve ter sido enviada

  # ---------- Página da instituição ----------
  Esquema do Cenário: A página de <tipo> mostra as abas do tipo
    Dado que existe a instituição "[Automação] Instituição de Teste" do tipo "<tipo>"
    Quando abro Instituições
    E abro a aba "Descobrir" das instituições
    E abro a página da instituição "[Automação] Instituição de Teste"
    Então a página deve mostrar as abas "Feed | Organograma | Vagas | Arquivos | Avaliações | <abas do tipo>"
    E a página deve esconder as abas "<abas escondidas>"

    Exemplos:
      | tipo                       | abas do tipo                       | abas escondidas                    |
      | Ensino superior            | Cursos \| Atléticas \| Ensalamento | Atendimento \| Exames              |
      | Hospital                   | Atendimento                        | Cursos \| Atléticas \| Ensalamento |
      | Laboratório                | Exames                             | Cursos \| Atendimento              |
      | Farmácia                   | Serviços                           | Cursos \| Produtos                 |
      | Indústria farmacêutica     | Produtos                           | Cursos \| Serviços                 |
      | Plano de saúde / Operadora | Rede Credenciada                   | Cursos \| Atendimento              |

  Cenário: Quem visita a página não vê as opções de quem administra
    Dado que existe a instituição "[Automação] Hospital Vida" do tipo "Hospital"
    Quando abro Instituições
    E abro a aba "Descobrir" das instituições
    E abro a página da instituição "[Automação] Hospital Vida"
    Então não devo ver as opções de quem administra a página
    E não devo ver a opção de excluir a instituição

  # Excluir instituição é só para admin da plataforma: nem o dono vê o botão
  Cenário: O dono não vê a opção de excluir a instituição
    Dado que administro a instituição "[Automação] Clínica Bem Estar", ainda não verificada
    Quando abro Instituições
    E abro a página da instituição "[Automação] Clínica Bem Estar"
    Então devo ver as opções de quem administra a página
    E não devo ver a opção de excluir a instituição

  @regressao
  Cenário: Publicar em nome da instituição
    Dado que administro a instituição "[Automação] Clínica Bem Estar", ainda não verificada
    Quando abro Instituições
    E abro a página da instituição "[Automação] Clínica Bem Estar"
    E publico na página da instituição o texto "Nova unidade aberta! [Automação]"
    Então devo ver o aviso "Publicação criada!"
    E devo ver a publicação "Nova unidade aberta! [Automação]" no feed da instituição "[Automação] Clínica Bem Estar"
