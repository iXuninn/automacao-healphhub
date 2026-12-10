# language: pt
@logado @instituicoes
Funcionalidade: Arquivos e avaliações da página da instituição
  Como quem administra ou visita a página de uma instituição
  Quero compartilhar arquivos e avaliar a instituição
  Para quem visita a página ter documentos e a opinião de outras pessoas

  Contexto:
    Dado que estou logado no HealphHub

  # ---------- Arquivos (o envio ao armazenamento S3 é simulado no ambiente local) ----------
  @regressao
  Cenário: Enviar e remover um arquivo da página
    Dado que administro a instituição "[Automação] Hospital Arquivos" do tipo "Hospital"
    Quando abro a aba "Arquivos" da minha instituição "[Automação] Hospital Arquivos"
    Então a aba Arquivos deve estar vazia
    Quando envio o arquivo "trabalho-teste.pdf" na página
    Então devo ver na página o arquivo "trabalho-teste.pdf" enviado por mim
    Quando removo da página o arquivo "trabalho-teste.pdf"
    Então a aba Arquivos deve estar vazia

  Cenário: Quem visita a página vê os arquivos mas não envia nem remove
    Dado que outra pessoa administra o hospital "[Automação] Hospital Vizinho" com o arquivo "regimento.pdf"
    Quando abro Instituições
    E abro a aba "Descobrir" das instituições
    E abro a página da instituição "[Automação] Hospital Vizinho"
    E abro a aba "Arquivos" da página
    Então devo ver na página o arquivo "regimento.pdf" enviado pela outra pessoa
    E não devo poder enviar nem remover arquivos

  # ---------- Avaliações ----------
  @regressao
  Cenário: Avaliar uma instituição com nota e comentário
    Dado que outra pessoa administra o hospital "[Automação] Hospital Vizinho"
    Quando abro Instituições
    E abro a aba "Descobrir" das instituições
    E abro a página da instituição "[Automação] Hospital Vizinho"
    E abro a aba "Avaliações" da página
    Então a instituição ainda não deve ter avaliações
    Quando avalio a instituição com 4 estrelas e o comentário "Atendimento rápido e equipe atenciosa."
    Então devo ver o aviso "Avaliação enviada!"
    E a média da instituição deve ser "4.0" com 1 avaliação
    E devo ver a minha avaliação com 4 estrelas e o comentário "Atendimento rápido e equipe atenciosa."
    E o formulário deve mostrar "Sua avaliação" com 4 estrelas e o comentário "Atendimento rápido e equipe atenciosa."

  Cenário: Avaliar sem escolher a nota não envia
    Dado que outra pessoa administra o hospital "[Automação] Hospital Vizinho"
    Quando abro Instituições
    E abro a aba "Descobrir" das instituições
    E abro a página da instituição "[Automação] Hospital Vizinho"
    E abro a aba "Avaliações" da página
    E tento enviar a avaliação sem escolher a nota
    Então devo ver o aviso "Escolha uma nota de 1 a 5 estrelas."
    E nenhuma avaliação deve ter sido enviada
    E a instituição ainda não deve ter avaliações

  Cenário: Avaliar de novo atualiza a avaliação em vez de criar outra
    Dado que outra pessoa administra o hospital "[Automação] Hospital Vizinho"
    E que já avaliei o hospital com 2 estrelas e o comentário "Demorou muito."
    Quando abro Instituições
    E abro a aba "Descobrir" das instituições
    E abro a página da instituição "[Automação] Hospital Vizinho"
    E abro a aba "Avaliações" da página
    Então o formulário deve mostrar "Sua avaliação" com 2 estrelas e o comentário "Demorou muito."
    Quando avalio a instituição com 5 estrelas e o comentário "Na segunda vez foi ótimo."
    Então a média da instituição deve ser "5.0" com 1 avaliação
    E devo ver a minha avaliação com 5 estrelas e o comentário "Na segunda vez foi ótimo."

  Cenário: A média considera as avaliações de todas as pessoas
    Dado que outra pessoa administra o hospital "[Automação] Hospital Vizinho"
    E que a outra pessoa avaliou o hospital com 2 estrelas e o comentário "Fila grande."
    Quando abro Instituições
    E abro a aba "Descobrir" das instituições
    E abro a página da instituição "[Automação] Hospital Vizinho"
    E abro a aba "Avaliações" da página
    E avalio a instituição com 5 estrelas sem comentário
    Então a média da instituição deve ser "3.5" com 2 avaliações
    E devo ver a avaliação da outra pessoa com 2 estrelas e o comentário "Fila grande."

  @regressao
  Cenário: Remover a minha avaliação
    Dado que outra pessoa administra o hospital "[Automação] Hospital Vizinho"
    E que já avaliei o hospital com 3 estrelas e o comentário "Razoável."
    Quando abro Instituições
    E abro a aba "Descobrir" das instituições
    E abro a página da instituição "[Automação] Hospital Vizinho"
    E abro a aba "Avaliações" da página
    E removo a minha avaliação
    Então devo ver o aviso "Avaliação removida."
    E a instituição ainda não deve ter avaliações
    E não devo ver a opção de remover avaliação

  @regressao
  Cenário: Denunciar a avaliação de outra pessoa
    Dado que outra pessoa administra o hospital "[Automação] Hospital Vizinho"
    E que a outra pessoa avaliou o hospital com 1 estrela e o comentário "Péssimo, não recomendo ninguém."
    E que já avaliei o hospital com 4 estrelas e o comentário "Gostei."
    Quando abro Instituições
    E abro a aba "Descobrir" das instituições
    E abro a página da instituição "[Automação] Hospital Vizinho"
    E abro a aba "Avaliações" da página
    E denuncio a avaliação da outra pessoa como "Assédio"
    Então devo ver o aviso "Denúncia enviada. Obrigado por ajudar a manter a comunidade segura."
    E não devo poder denunciar a minha própria avaliação

  @skip @bug-B-15
  Cenário: Quem administra a página não avalia a própria instituição
    Dado que administro a instituição "[Automação] Hospital Avaliado" do tipo "Hospital"
    Quando abro a aba "Avaliações" da minha instituição "[Automação] Hospital Avaliado"
    Então não devo ver o formulário de avaliação
