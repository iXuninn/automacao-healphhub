# language: pt
@logado @instituicoes
Funcionalidade: Verificação e reivindicação de páginas de instituição
  Como quem representa uma instituição
  Quero comprovar meu vínculo com ela
  Para a página ganhar o selo de verificada ou passar para mim

  # O código de verificação vai por e-mail; no ambiente local ele não sai (fica só no console do
  # servidor), então o pedido recebe pelo banco LOCAL o código fixo dos testes. Só pedidos de
  # instituições "[Automação]". A equipe do HealphHub que decide os pedidos é a "outra pessoa"
  # (conta descartável), com permissão de admin da plataforma só durante a decisão.

  Contexto:
    Dado que estou logado no HealphHub

  # ---------- Verificação (selo) ----------
  @regressao
  Cenário: Pedir a verificação da página pelo e-mail institucional
    Dado que administro a instituição "[Automação] Clínica Selo", ainda não verificada
    Quando abro as configurações da minha instituição "[Automação] Clínica Selo"
    Então a verificação da página deve estar "Verificação pendente"
    Quando abro o pedido de verificação da página
    Então a janela de verificação deve ter o título "Verificar a página"
    Quando peço o código no e-mail institucional "rh@clinica.automacao.test"
    Então devo ver que o código foi enviado para "rh***@clinica.automacao.test"
    Quando digito o código que chegou no e-mail
    Então devo ver o aviso "Recebemos seu pedido. Nossa equipe vai revisar e você recebe uma notificação."
    E a janela de verificação deve fechar
    E a seção de verificação deve mostrar "Pedido de verificação em análise pela equipe do HealphHub."

  Cenário: Código de verificação errado
    Dado que administro a instituição "[Automação] Clínica Selo", ainda não verificada
    Quando abro as configurações da minha instituição "[Automação] Clínica Selo"
    E abro o pedido de verificação da página
    E peço o código no e-mail institucional "rh@clinica.automacao.test"
    E digito o código "000000"
    Então devo ver o erro da verificação "Código inválido ou expirado."

  Cenário: E-mail gratuito não comprova vínculo
    Dado que administro a instituição "[Automação] Clínica Selo", ainda não verificada
    Quando abro as configurações da minha instituição "[Automação] Clínica Selo"
    E abro o pedido de verificação da página
    E tento pedir o código no e-mail institucional "clinica.selo@gmail.com"
    Então devo ver o erro da verificação "Use um e-mail com o domínio da instituição — e-mails gratuitos (Gmail, Hotmail…) não comprovam vínculo."

  Cenário: Pedir o código sem informar o e-mail
    Dado que administro a instituição "[Automação] Clínica Selo", ainda não verificada
    Quando abro as configurações da minha instituição "[Automação] Clínica Selo"
    E abro o pedido de verificação da página
    E tento pedir o código sem informar o e-mail institucional
    Então devo ver o erro da verificação "Informe o e-mail institucional."
    E nenhum código deve ter sido pedido

  Cenário: Código pela Receita Federal só com CNPJ conferido
    Dado que administro a instituição "[Automação] Clínica Selo", ainda não verificada
    Quando abro as configurações da minha instituição "[Automação] Clínica Selo"
    Então a seção de verificação deve mostrar "Sem CNPJ informado. Adicione em Perfil para liberar a verificação mais rápida."
    Quando abro o pedido de verificação da página
    Então o código pela Receita Federal deve estar indisponível com o aviso "Disponível quando a página tem um CNPJ ativo conferido na Receita (Configurações → Perfil)."

  @regressao
  Cenário: Pedido aprovado pela equipe do HealphHub dá o selo à página
    Dado que administro a instituição "[Automação] Clínica Selo", ainda não verificada
    E que pedi a verificação da minha instituição pelo e-mail "rh@clinica.automacao.test"
    E que a equipe do HealphHub aprovou o pedido da minha instituição
    Quando abro as configurações da minha instituição "[Automação] Clínica Selo"
    Então a verificação da página deve estar "Verificado"
    E a seção de verificação deve mostrar "Selo obtido via: revisão manual"
    E não devo ver o botão de pedir verificação
    E a página deve ter o selo de verificada

  Cenário: Pedido recusado pela equipe do HealphHub mostra o motivo
    Dado que administro a instituição "[Automação] Clínica Selo", ainda não verificada
    E que pedi a verificação da minha instituição pelo e-mail "rh@clinica.automacao.test"
    E que a equipe do HealphHub recusou o pedido da minha instituição com o motivo "O e-mail não é da instituição."
    Quando abro as configurações da minha instituição "[Automação] Clínica Selo"
    Então a verificação da página deve estar "Verificação recusada"
    E a seção de verificação deve mostrar "Verificação recusada: O e-mail não é da instituição."
    E a página deve mostrar a etiqueta "Verificação recusada"

  # ---------- Reivindicação ----------
  @regressao
  Cenário: Reivindicar a página de uma instituição que eu represento
    Dado que outra pessoa administra a instituição "[Automação] Hospital Reivindicado"
    Quando abro Instituições
    E abro a aba "Descobrir" das instituições
    E abro a página da instituição "[Automação] Hospital Reivindicado"
    Então devo ver o botão de reivindicar a página
    Quando clico para reivindicar a página
    Então a janela de verificação deve ter o título "Reivindicar a página"
    Quando peço o código no e-mail institucional "diretoria@hospital.automacao.test"
    E digito o código que chegou no e-mail
    Então devo ver o aviso "Recebemos seu pedido. Nossa equipe vai revisar e você recebe uma notificação."
    Quando clico para reivindicar a página
    Então a janela de verificação deve mostrar "Pedido de verificação em análise pela equipe do HealphHub."

  Cenário: Página verificada não pode ser reivindicada
    Dado que outra pessoa administra a instituição verificada "[Automação] Hospital Oficial"
    Quando abro Instituições
    E abro a aba "Descobrir" das instituições
    E abro a página da instituição "[Automação] Hospital Oficial"
    Então não devo ver o botão de reivindicar a página

  Cenário: Quem administra a página vê a reivindicação de outra pessoa
    Dado que administro a instituição "[Automação] Clínica Selo", ainda não verificada
    E que a outra pessoa reivindicou a minha instituição pelo e-mail "contato@clinica.automacao.test"
    Quando abro as configurações da minha instituição "[Automação] Clínica Selo"
    Então devo ver a reivindicação aberta da outra pessoa "Em análise pela equipe do HealphHub."
    Quando abro o histórico da página
    Então o histórico deve mostrar sobre a outra pessoa "{pessoa} reivindicou a página (e-mail institucional)"

  Cenário: Reivindicação aprovada passa a página para mim
    Dado que outra pessoa administra a instituição "[Automação] Hospital Reivindicado"
    E que pedi a página da outra pessoa pelo e-mail "diretoria@hospital.automacao.test"
    E que a equipe do HealphHub aprovou o meu pedido da página da outra pessoa
    Quando abro as configurações da minha instituição "[Automação] Hospital Reivindicado"
    Então devo me ver na equipe como "Proprietário"
    E a outra pessoa não deve estar na equipe
    E a página deve ter o selo de verificada
