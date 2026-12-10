# language: pt

@logado @comunidades
Funcionalidade: Comunidades
  Como profissional da saúde logado
  Quero criar, participar e administrar comunidades
  Para trocar conhecimento com quem tem os mesmos interesses

  # Toda comunidade dos testes começa com "[Automação]": no fim do cenário, as que a conta de teste
  # criou são excluídas e ela sai das que participa. A outra pessoa (conta descartável) apaga a
  # própria conta no fim, levando junto a comunidade dela. Fotos e banner precisam do armazenamento
  # S3 (não existe no ambiente local); o envio de arquivo é simulado.

  Contexto:
    Dado que estou logado no HealphHub

  @regressao
  Cenário: Abrir a tela de Comunidades
    Quando abro a tela de Comunidades
    Então devo ver o diretório de comunidades com as abas Seu Feed, Descobrir e Perto de você

  Esquema do Cenário: Abrir a aba <aba> das comunidades
    Quando abro a tela de Comunidades
    E abro a aba "<aba>" das comunidades
    Então devo ver a aba "<aba>" das comunidades com o título "<titulo>"

    Exemplos:
      | aba           | titulo                |
      | Descobrir     | Comunidades sugeridas |
      | Perto de você | Perto de você         |

  @regressao
  Cenário: Criar uma comunidade
    Quando abro a tela de Comunidades
    E crio a comunidade "[Automação] Cardiologia em Debate" com a descrição "Casos clínicos e atualizações em cardiologia." e o segmento "Cardiologia"
    Então devo ver o aviso "Comunidade criada com sucesso!"
    E a janela de criação deve fechar
    E devo ver a comunidade "[Automação] Cardiologia em Debate" na lista Você administra

  Esquema do Cenário: Não criar comunidade sem <campo>
    Quando abro a tela de Comunidades
    E tento criar uma comunidade sem o campo "<campo>"
    Então devo ver o aviso "Por favor, preencha nome, descrição e segmento da comunidade."
    E nenhuma comunidade deve ser criada

    Exemplos:
      | campo     |
      | nome      |
      | descrição |
      | segmento  |

  Cenário: Preencher a criação com um modelo pronto
    Quando abro a tela de Comunidades
    E abro a criação de comunidade
    E escolho o modelo "Vivendo com Diabetes"
    Então os campos devem ficar com nome "Vivendo com Diabetes", segmento "Diabetes" e descrição "Espaço de apoio e troca de experiências para pessoas com diabetes tipo 1 ou 2 e seus cuidadores."

  Cenário: Pesquisar nas comunidades da barra lateral
    Dado que administro a comunidade "[Automação] Grupo de Neurologia"
    Quando abro a tela de Comunidades
    E pesquiso "neurologia" nas comunidades
    Então a comunidade "[Automação] Grupo de Neurologia" deve aparecer na barra lateral
    Quando pesquiso "nada-com-esse-nome" nas comunidades
    Então a comunidade "[Automação] Grupo de Neurologia" não deve aparecer na barra lateral

  @regressao
  Cenário: Abrir a página de uma comunidade que administro
    Dado que administro a comunidade "[Automação] Pediatria Hoje"
    Quando abro a tela de Comunidades
    E abro essa comunidade pela lista Você administra
    Então devo ver a página da comunidade com meu papel de "Dono"

  Esquema do Cenário: Abrir a aba <aba> da página da comunidade
    Dado que administro a comunidade "[Automação] Comunidade com abas"
    Quando abro a página dessa comunidade
    E abro a aba "<aba>" da comunidade
    Então devo ver a aba "<aba>" da comunidade com o aviso "<aviso>"

    Exemplos:
      | aba      | aviso                                         |
      | Fotos    | Nenhuma foto publicada nesta comunidade ainda. |
      | Arquivos | Nenhum arquivo disponível ainda.               |

  @regressao
  Cenário: Publicar dentro da comunidade
    Dado que administro a comunidade "[Automação] Plantão Clínico"
    Quando abro a página dessa comunidade
    Então devo ver a aba "Feed" da comunidade com o aviso "Nenhuma publicação nesta comunidade ainda."
    Quando publico "[Automação] Primeira publicação da comunidade" na comunidade
    Então devo ver a publicação "[Automação] Primeira publicação da comunidade" no feed da comunidade

  Cenário: Aprovar a publicação de um membro
    Dado que existe outra pessoa no HealphHub
    E que administro a comunidade "[Automação] Comunidade moderada"
    E que a comunidade exige aprovação das publicações
    E que essa pessoa participa da comunidade
    E que essa pessoa publicou "[Automação] Publicação esperando aprovação" na comunidade
    Quando abro a página dessa comunidade
    Então devo ver a publicação dela aguardando aprovação
    Quando aprovo a publicação dela
    Então devo ver o aviso "Publicação aprovada."
    E a publicação "[Automação] Publicação esperando aprovação" dela deve aparecer aprovada

  Cenário: Enviar e remover um arquivo da comunidade
    Dado que administro a comunidade "[Automação] Comunidade com arquivos"
    Quando abro a página dessa comunidade
    E abro a aba "Arquivos" da comunidade
    E envio o arquivo "imagem-teste.png" na comunidade
    Então devo ver o arquivo "imagem-teste.png" enviado por mim
    Quando removo o arquivo "imagem-teste.png" da comunidade
    Então não deve haver arquivos na comunidade

  Cenário: Editar o nome e exigir aprovação das publicações
    Dado que administro a comunidade "[Automação] Nome antigo"
    Quando abro a página dessa comunidade
    E abro as configurações da comunidade
    E mudo o nome da comunidade para "[Automação] Nome novo"
    E ativo a aprovação das publicações
    E salvo as configurações da comunidade
    Então devo ver o aviso "Configurações da comunidade atualizadas!"
    E a página da comunidade deve mostrar o nome "[Automação] Nome novo"
    E a aprovação das publicações deve ter sido ativada

  Cenário: Não salvar as configurações sem nome
    Dado que administro a comunidade "[Automação] Comunidade sem nome"
    Quando abro a página dessa comunidade
    E abro as configurações da comunidade
    E apago o nome da comunidade
    E tento salvar as configurações da comunidade
    Então devo ver o aviso "Informe o nome da comunidade."
    E nada deve ser salvo na comunidade

  Cenário: Tornar um membro administrador e tirar depois
    Dado que existe outra pessoa no HealphHub
    E que administro a comunidade "[Automação] Comunidade com admins"
    E que essa pessoa participa da comunidade
    Quando abro a página dessa comunidade
    E abro as configurações da comunidade
    E torno essa pessoa administradora da comunidade
    Então ela deve aparecer entre os administradores
    Quando tiro essa pessoa dos administradores
    Então a comunidade não deve ter administradores além do dono

  Cenário: Compartilhar o link da comunidade
    Dado que administro a comunidade "[Automação] Comunidade para compartilhar"
    Quando abro a página dessa comunidade
    E compartilho a comunidade
    Então devo ver o aviso "Link copiado!"
    E o link copiado deve ser o endereço da comunidade

  Cenário: Participar da comunidade de outra pessoa e sair dela
    Dado que existe outra pessoa no HealphHub
    E que essa pessoa criou a comunidade "[Automação] Comunidade da colega"
    Quando abro a tela de Comunidades
    E abro a aba "Descobrir" das comunidades
    E participo da comunidade "[Automação] Comunidade da colega" pelo cartão
    Então a comunidade "[Automação] Comunidade da colega" não deve aparecer em Descobrir
    E devo ver a comunidade "[Automação] Comunidade da colega" em Suas comunidades
    Quando abro a página dessa comunidade
    Então devo ver o botão "Sair da Comunidade" na comunidade
    Quando saio da comunidade
    Então devo ver o botão "Participar" na comunidade

  Cenário: Excluir uma comunidade
    Dado que administro a comunidade "[Automação] Comunidade para excluir"
    Quando abro a página dessa comunidade
    E abro as configurações da comunidade
    E excluo a comunidade
    Então devo ver o aviso "Comunidade excluída."
    E a comunidade "[Automação] Comunidade para excluir" não deve aparecer na lista Você administra
