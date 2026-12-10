# language: pt
@publicas
Funcionalidade: Páginas públicas
  Como visitante do HealphHub (sem login)
  Quero usar as páginas de ajuda, contato e informações
  Para tirar dúvidas e falar com a equipe

  # ---------- FAQ ----------
  Cenário: Abrir e fechar uma pergunta do FAQ
    Dado que acesso a página pública "/faq.html"
    Então devo ver o título "Perguntas frequentes"
    Quando clico na pergunta 1 do FAQ
    Então a resposta da pergunta 1 deve estar aberta
    Quando clico na pergunta 1 do FAQ
    Então a resposta da pergunta 1 deve estar fechada

  # ---------- Contato ----------
  @regressao
  Cenário: Enviar uma mensagem pelo contato
    Dado que acesso a página pública "/contato.html"
    Quando preencho o formulário de contato com dados válidos
    E envio o formulário de contato
    Então devo ver a confirmação de mensagem enviada

  Cenário: Recusar nome muito curto no contato
    Dado que acesso a página pública "/contato.html"
    Quando preencho o formulário de contato com o nome "A"
    E envio o formulário de contato
    Então devo ver o erro do contato "Informe um nome válido (2 a 120 caracteres)."

  Cenário: Recusar email inválido no contato
    Dado que acesso a página pública "/contato.html"
    Quando preencho o formulário de contato com o email "email-invalido"
    E envio o formulário de contato
    Então o campo "email" do contato deve ser recusado pelo navegador

  Cenário: Exigir a mensagem no contato
    Dado que acesso a página pública "/contato.html"
    Quando preencho o formulário de contato sem a mensagem
    E envio o formulário de contato
    Então o campo "mensagem" do contato deve ser recusado pelo navegador

  # ---------- Feedback ----------
  # O feedback fica no link curto /feedback (de propósito: /feedback.html não é público)
  Cenário: Página de feedback abre pelo link curto
    Dado que acesso a página pública "/feedback"
    Então o servidor deve responder 200 para "/feedback"
    E o servidor deve responder 404 para "/feedback.html"

  Cenário: Enviar um feedback
    Dado que acesso a página pública "/feedback"
    Quando dou a nota 5 no feedback
    E escolho a categoria "Sugestão" no feedback
    E escrevo um feedback válido
    E envio o feedback
    Então devo ver a confirmação de feedback enviado

  Cenário: Exigir a categoria do feedback
    Dado que acesso a página pública "/feedback"
    Quando escrevo um feedback válido
    E envio o feedback
    Então devo ver o erro do feedback "Escolha sobre o que é o feedback."

  Cenário: Exigir uma mensagem mínima no feedback
    Dado que acesso a página pública "/feedback"
    Quando escolho a categoria "Problema" no feedback
    E escrevo o feedback "Oi"
    E envio o feedback
    Então devo ver o erro do feedback "Escreva pelo menos algumas palavras."

  # ---------- Informações ----------
  Cenário: Carregar o relatório de transparência
    Dado que acesso a página de transparência
    Então devo ver o título "Relatório de transparência"
    E devo ver o relatório de transparência carregado

  Esquema do Cenário: Página "<titulo>" abre com conteúdo
    Dado que acesso a página pública "<pagina>"
    Então devo ver o título "<titulo>"
    E a página deve ter conteúdo

    Exemplos:
      | pagina                      | titulo                                 |
      | /termos.html                | Termos de Uso do HealphHub             |
      | /privacidade.html           | Política de Privacidade do HealphHub   |
      | /diretrizes-comunidade.html | Diretrizes da Comunidade do HealphHub  |

  # ---------- Perfil e comunidade públicos ----------
  @regressao
  Cenário: Visitante abre o perfil público de uma pessoa
    Dado que existe uma pessoa com perfil e comunidade públicos
    Quando abro o perfil público dessa pessoa
    Então devo ver o nome e a bio dessa pessoa na página pública

  # Bug B-02 (mapa): nesse 404 o CSS e a tradução não carregam (caminhos relativos em 404.html)
  Cenário: Perfil público inexistente mostra a página 404
    Dado que abro o endereço "/in/ninguem-com-esse-usuario" sem login
    Então devo ver o título "Página não encontrada"
    E o servidor deve responder 404 para "/in/ninguem-com-esse-usuario"

  Cenário: Visitante abre a página pública de uma comunidade
    Dado que existe uma pessoa com perfil e comunidade públicos
    Quando abro a página pública da comunidade dessa pessoa
    Então devo ver o nome e a descrição da comunidade na página pública

  @logado
  Cenário: Pessoa logada abre o perfil pelo endereço público dentro do app
    Dado que existe uma pessoa com perfil e comunidade públicos
    E que estou logado no HealphHub
    Quando abro o endereço do perfil dessa pessoa
    Então devo ver o perfil dessa pessoa dentro do app

  # ---------- Entrada no site ----------
  @regressao
  Cenário: Visitante que abre o site vê a tela de login
    Dado que acesso a página pública "/"
    Então devo ver a tela de login

  Cenário: Link de convite de grupo sem login leva à tela de login
    Dado que acesso a página pública "/grupo/convite-de-teste-123"
    Então devo ver a tela de login
    E o convite "convite-de-teste-123" deve ficar guardado para depois do login

  @regressao
  Cenário: Endereço inexistente mostra a página 404
    Dado que acesso a página pública "/pagina-que-nao-existe"
    Então devo ver o título "Página não encontrada"
    E o servidor deve responder 404 para "/pagina-que-nao-existe"
