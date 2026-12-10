# language: pt

@rodape
Funcionalidade: Links institucionais do rodapé
  Como visitante do HealphHub
  Quero acessar as páginas institucionais
  Para conhecer as regras e tirar dúvidas sobre a plataforma

  Contexto:
    Dado que acesso o HealphHub

  Esquema do Cenário: Link "<texto>" aponta para uma página disponível
    Então o rodapé deve ter o link "<texto>" para "<destino>"
    E a página "<destino>" deve estar disponível

    Exemplos:
      | texto                | destino           |
      | Perguntas frequentes | /faq.html         |
      | Contato              | /contato.html     |
      | Termos de Uso        | /termos.html      |
      | Privacidade          | /privacidade.html |

  @smoke @regressao
  Cenário: Navegar para os Termos de Uso
    Quando clico no link "Termos de Uso" do rodapé
    Então devo ser direcionado para "/termos.html"
