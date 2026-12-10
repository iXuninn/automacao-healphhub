# language: pt

@logado @biblioteca
Funcionalidade: Biblioteca
  Como profissional da saúde logado
  Quero consultar e enviar trabalhos acadêmicos e estudos de caso
  Para compartilhar conhecimento com a comunidade

  # Enviar um trabalho de verdade grava o arquivo no armazenamento S3, que não existe no ambiente
  # local. Por isso, nos cenários com "trabalhos de exemplo" e no envio, a lista e o envio são
  # simulados: a tela, as seções, a busca e o formulário são reais. A recusa de um arquivo que não é
  # PDF/DOCX passa pelo servidor de verdade (ele recusa antes de chegar ao S3).

  Contexto:
    Dado que estou logado no HealphHub

  @regressao
  Cenário: Abrir a Biblioteca
    Quando abro a Biblioteca
    Então devo ver a Biblioteca com as seções Todos, Estudos de caso, Trabalhos acadêmicos e Meus envios

  Cenário: Ver os cartões dos trabalhos
    Dado que a biblioteca tem trabalhos de exemplo
    Quando abro a Biblioteca
    Então o trabalho "Caso clínico de insuficiência cardíaca" deve mostrar o tipo "Estudo de caso", o selo "Validado por IA" e o autor "Dra. Ana Lima"
    E o trabalho "TCC sobre vacinação infantil" deve mostrar o tipo "Trabalho escolar · TCC", o selo "Postagem de usuário" e o autor "Carlos Souza"
    E as seções devem mostrar as quantidades:
      | seção                | quantidade |
      | Todos                | 3          |
      | Estudos de caso      | 1          |
      | Trabalhos acadêmicos | 2          |
      | Meus envios          | 1          |

  @regressao
  Cenário: Filtrar os trabalhos por seção
    Dado que a biblioteca tem trabalhos de exemplo
    Quando abro a Biblioteca
    Então devo ver só os trabalhos:
      | Caso clínico de insuficiência cardíaca |
      | TCC sobre vacinação infantil           |
      | Artigo sobre sono e plantão            |
    Quando abro a seção "Estudos de caso" da Biblioteca
    Então devo ver a seção "Estudos de caso" ativa
    E devo ver só os trabalhos:
      | Caso clínico de insuficiência cardíaca |
    Quando abro a seção "Trabalhos acadêmicos" da Biblioteca
    Então devo ver a seção "Trabalhos acadêmicos" ativa
    E devo ver só os trabalhos:
      | TCC sobre vacinação infantil |
      | Artigo sobre sono e plantão  |
    Quando abro a seção "Meus envios" da Biblioteca
    Então devo ver a seção "Meus envios" ativa
    E devo ver só os trabalhos:
      | Artigo sobre sono e plantão |

  Cenário: Pesquisar trabalhos
    Dado que a biblioteca tem trabalhos de exemplo
    Quando abro a Biblioteca
    E pesquiso "vacinação" na Biblioteca
    Então devo ver só os trabalhos:
      | TCC sobre vacinação infantil |
    Quando pesquiso "dispneia" na Biblioteca
    Então devo ver só os trabalhos:
      | Caso clínico de insuficiência cardíaca |
    Quando pesquiso "nada-com-esse-nome" na Biblioteca
    Então devo ver o aviso "Nenhum trabalho encontrado para essa busca." na Biblioteca

  Cenário: Seção sem trabalhos
    Dado que a biblioteca tem trabalhos de exemplo de outras pessoas
    Quando abro a Biblioteca
    E abro a seção "Meus envios" da Biblioteca
    Então devo ver o aviso "Nada nesta seção ainda." na Biblioteca

  Cenário: Biblioteca sem nenhum trabalho
    Dado que a biblioteca está vazia
    Quando abro a Biblioteca
    Então devo ver o aviso "Nenhum trabalho ou estudo de caso enviado ainda." na Biblioteca

  Cenário: Falha ao carregar a Biblioteca
    Dado que a biblioteca está fora do ar
    Quando abro a Biblioteca
    Então devo ver o aviso "Não foi possível carregar os trabalhos e estudos de caso agora." na Biblioteca

  Cenário: Tipo de trabalho escolar só aparece para trabalho escolar
    Quando abro a Biblioteca
    E abro o envio de trabalho
    Então o campo do tipo de trabalho escolar deve estar "escondido"
    Quando escolho o tipo "Trabalho escolar" no envio
    Então o campo do tipo de trabalho escolar deve estar "visível"
    Quando escolho o tipo "Estudo de caso" no envio
    Então o campo do tipo de trabalho escolar deve estar "escondido"

  @regressao
  Cenário: Enviar um trabalho
    Dado que a biblioteca tem trabalhos de exemplo
    Quando abro a Biblioteca
    E abro o envio de trabalho
    E preencho o envio com o título "[Automação] TCC sobre saúde mental", a descrição "Saúde mental de residentes.", o tipo "Trabalho escolar", o subtipo "TCC" e o arquivo "trabalho-teste.pdf"
    E envio o trabalho
    Então o envio deve levar o título "[Automação] TCC sobre saúde mental", o tipo "school_work", o subtipo "tcc" e o arquivo "trabalho-teste.pdf"
    E a janela de envio deve fechar
    Quando abro a seção "Meus envios" da Biblioteca
    Então devo ver só os trabalhos:
      | [Automação] TCC sobre saúde mental |
      | Artigo sobre sono e plantão        |

  Cenário: Não enviar trabalho sem título
    Quando abro a Biblioteca
    E abro o envio de trabalho
    E preencho o envio só com o arquivo "trabalho-teste.pdf"
    E tento enviar o trabalho
    Então nenhum trabalho deve ser enviado

  Cenário: Recusar arquivo que não é PDF nem DOCX
    Quando abro a Biblioteca
    E abro o envio de trabalho
    E preencho o envio com o título "[Automação] Arquivo de texto" e o arquivo "anotacoes.txt"
    E envio o trabalho para o servidor
    Então devo ver o erro "Envie um arquivo PDF ou DOCX (Word)." no envio
