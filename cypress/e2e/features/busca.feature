# language: pt
@logado @busca
Funcionalidade: Busca global
  Como usuário logado
  Quero buscar pessoas e conteúdos pela barra do topo
  Para encontrar rapidamente quem ou o que procuro

  Contexto:
    Dado que existe outra pessoa cadastrada no HealphHub
    E que estou logado no HealphHub

  @regressao
  Cenário: Buscar uma pessoa e abrir o perfil dela
    Quando busco pelo nome dessa pessoa
    Então devo ver essa pessoa na seção "Pessoas" da busca
    Quando abro o resultado dessa pessoa
    Então devo ver o perfil público dessa pessoa

  Cenário: Carregar mais pessoas na busca
    Dado que existem 7 pessoas com o mesmo sobrenome no HealphHub
    Quando busco por esse sobrenome
    Então devo ver 6 pessoas na busca
    Quando carrego mais pessoas na busca
    Então devo ver 7 pessoas na busca
    E não deve haver mais pessoas para carregar

  Cenário: Buscar sem encontrar resultados
    Quando busco por "zzqxwv nada encontrado"
    Então devo ver a mensagem de busca sem resultados

  Cenário: Não buscar com menos de 2 letras
    Quando busco por "a"
    Então nenhuma busca deve ser feita

  Cenário: Fechar os resultados com a tecla Esc
    Quando busco pelo nome dessa pessoa
    Então os resultados da busca devem aparecer
    Quando aperto Esc na busca
    Então os resultados da busca não devem aparecer

  Cenário: Fechar os resultados ao clicar fora
    Quando busco pelo nome dessa pessoa
    Então os resultados da busca devem aparecer
    Quando clico fora da busca
    Então os resultados da busca não devem aparecer
