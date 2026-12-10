# language: pt
@logado @ajuda
Funcionalidade: Ajuda e Suporte
  Como usuário logado
  Quero consultar a ajuda e relatar problemas
  Para resolver dúvidas e avisar a equipe do HealphHub

  Contexto:
    Dado que estou logado no HealphHub
    E abro a página de Ajuda e Suporte

  @regressao
  Cenário: Ver os atalhos e os termos da página de ajuda
    Então devo ver os atalhos da ajuda:
      | Central de Ajuda                  |
      | Central de Proteção contra Golpes |
      | Relatar um Problema               |
    E os termos e políticas devem apontar para páginas que existem:
      | /termos.html                |
      | /privacidade.html           |
      | /diretrizes-comunidade.html |

  Cenário: Voltar para o início pela página de ajuda
    Quando volto para o início pela página de ajuda
    Então a página de ajuda deve ser fechada

  @regressao
  Cenário: Consultar a Central de Ajuda
    Quando abro o atalho "Central de Ajuda" da ajuda
    Então a janela "Central de Ajuda" deve ter as seções:
      | Configurações da Conta  |
      | Comunidades             |
      | Marketplace             |
      | Eventos                 |
      | Biblioteca              |
      | Privacidade e Segurança |
      | Login e Senha           |
    Quando fecho a janela "Central de Ajuda" pelo X
    E abro o atalho "Central de Ajuda" da ajuda
    E fecho a janela "Central de Ajuda" pelo botão do rodapé

  Cenário: Consultar a Central de Proteção contra Golpes
    Quando abro o atalho "Central de Proteção contra Golpes" da ajuda
    Então a janela "Central de Proteção contra Golpes" deve ter as seções:
      | Como identificar golpes na HealphHub |
      | Compras seguras no Marketplace       |
      | Autenticação em dois fatores (2FA)   |
      | Recuperação de conta                 |
      | Conformidade com a LGPD              |
      | Reportar vulnerabilidades            |
    Quando fecho a janela "Central de Proteção contra Golpes" pelo X
    E abro o atalho "Central de Proteção contra Golpes" da ajuda
    E fecho a janela "Central de Proteção contra Golpes" pelo botão do rodapé

  @regressao
  Cenário: Relatar um problema
    Quando abro o atalho "Relatar um Problema" da ajuda
    E escrevo um relato do tipo "Erro na plataforma" descrevendo o problema
    E envio o relato válido
    Então o relato deve ser enviado com os meus dados
    Quando fecho a confirmação do relato
    E abro o atalho "Relatar um Problema" da ajuda
    Então o formulário de relato deve estar em branco

  Esquema do Cenário: Relato sem descrição suficiente não é enviado (<caso>)
    Quando abro o atalho "Relatar um Problema" da ajuda
    E escrevo um relato do tipo "Sugestão de melhoria" com a mensagem "<mensagem>"
    E envio o relato
    Então devo ver o erro do relato "Descreva o problema com pelo menos 10 caracteres."
    E nenhum relato deve ser enviado

    Exemplos:
      | caso                | mensagem  |
      | vazio               |           |
      | 9 caracteres        | Tela erro |

  Cenário: Cancelar o relato descarta o que foi escrito
    Quando abro o atalho "Relatar um Problema" da ajuda
    E escrevo um relato do tipo "Outro" com a mensagem "Texto que vou descartar"
    E fecho a janela "Relatar um Problema" pelo botão do rodapé
    E abro o atalho "Relatar um Problema" da ajuda
    Então o formulário de relato deve estar em branco
