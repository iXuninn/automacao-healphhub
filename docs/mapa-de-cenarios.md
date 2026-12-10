# Mapa de cenários — HealphHub

Levantamento de **todos os cenários possíveis** do site, feito a partir do código do HealphHub
(`assets/js/*.js`, `partials/*.html`, `allpages.html`, `index.html` e rotas do `backend/`).

Serve como checklist: conforme os cenários forem automatizados, o status muda de ⬜ para ✅.

## Legenda

| Coluna | Significado |
|---|---|
| **Status** | ✅ automatizado · ⬜ a fazer · ⚠️ automatizar só até a tela (sem concluir a ação real) |
| **R** | **Regressão**: cenário que entra na suíte `@regressao` (caminho crítico, roda a cada mudança no site) |
| **Requisito** | O que o cenário precisa além da conta de teste: **2C** = segunda conta · **ADM** = conta administradora · **INST** = instituição criada pela conta de teste · **CD** = conta descartável (criada e apagada pelo próprio teste) |

### Funcional × Regressão

- **Funcional** = todos os cenários deste mapa. Cobrem cada função, inclusive validações e casos de erro.
- **Regressão** = os marcados com **R**. É o subconjunto que garante que o essencial continua funcionando.
  Ganha a tag `@regressao` e roda rápido: `npm.cmd run test:regressao`.

---

## 1. Antes do login

### 1.1 Login (`login.feature`)
| ID | Cenário | Status | R | Requisito |
|---|---|---|---|---|
| LOG-01 | Exibir a tela de login | ✅ | R | |
| LOG-02 | Validar campos obrigatórios (email / senha) | ✅ | | |
| LOG-03 | Mostrar e ocultar a senha | ✅ | | |
| LOG-04 | Login com credenciais inválidas | ✅ | R | |
| LOG-05 | Login que exige 2FA / confirmar sem código / código inválido / voltar | ✅ | | |
| LOG-06 | Login real com a conta de teste | ✅ | R | |
| LOG-07 | Trocar o idioma da tela de login (PT / EN / ES) | ⬜ | | |
| LOG-08 | Login social Google e LinkedIn redireciona para o provedor | ⬜ | | |
| LOG-09 | Bloqueio após muitas tentativas (limite de 10 em 15 min) | ⬜ | | API |
| LOG-10 | Mensagem "você saiu da conta" após logout | ⬜ | | |

### 1.2 Cadastro (`cadastro.feature`, `conta.feature`)
| ID | Cenário | Status | R | Requisito |
|---|---|---|---|---|
| CAD-01 | Abrir o assistente de cadastro | ✅ | R | |
| CAD-02 | Validações das etapas Conta, Dados pessoais e Profissional | ✅ | | |
| CAD-03 | Máscaras de telefone e CPF | ✅ | | |
| CAD-04 | Percorrer etapas opcionais e exigir aceite dos Termos | ✅ | | |
| CAD-05 | Criar conta completa com 2FA | ✅ | R | |
| CAD-06 | Recusar email já cadastrado | ⬜ | R | |
| CAD-07 | Recusar CPF já cadastrado | ⬜ | | |
| CAD-08 | Recusar menor de 18 anos | ⬜ | | |
| CAD-09 | Cadastro com outro país (DDI, conselho e estado mudam) | ⬜ | | |
| CAD-10 | Enviar foto de perfil e banner no cadastro | ⬜ | | |
| CAD-11 | Preencher formação, experiência e competências no cadastro | ⬜ | | |

### 1.3 Cookies e rodapé (`cookies.feature`, `rodape.feature`)
| ID | Cenário | Status | R | Requisito |
|---|---|---|---|---|
| COO-01 | Banner no primeiro acesso, aceitar, recusar | ✅ | R | |
| COO-02 | Bloquear cadastro e login social sem decisão | ✅ | | |
| ROD-01 | Links institucionais do rodapé | ✅ | | |

### 1.4 Páginas públicas
| ID | Cenário | Status | R | Requisito |
|---|---|---|---|---|
| PUB-01 | FAQ: abrir e fechar as perguntas (`publicas.feature`) | ✅ | | |
| PUB-02 | Contato: enviar mensagem | ✅ | R | |
| PUB-03 | Contato: nome curto, email inválido, mensagem obrigatória | ✅ | | |
| PUB-04 | Feedback (link curto `/feedback`): enviar / validar categoria e mensagem | ✅ | | |
| PUB-05 | Transparência: carregar os números | ✅ | | |
| PUB-06 | Termos, Privacidade e Diretrizes abrem com conteúdo | ✅ | | |
| PUB-07 | Rota inexistente mostra a página 404 | ✅ | | |
| PUB-08 | Perfil público (`/in/usuario`) deslogado; usuário inexistente dá 404; logado abre o perfil dentro do app | ✅ | R | |
| PUB-09 | Página pública de instituição (`/pagina/slug`) e links (`/pagina/slug/links`) | ⬜ | | INST |
| PUB-10 | Página pública de comunidade (`/comunidade/slug`) | ✅ | | |
| PUB-11 | Link de convite de grupo (`/grupo/token`) deslogado leva ao login e guarda o convite | ✅ | | |
| PUB-12 | Usuário logado que abre `/` vê o feed; deslogado vê o login | ✅ | R | |

---

## 2. Estrutura da área logada

### 2.1 Navegação e topo (`navegacao.feature`)
| ID | Cenário | Status | R | Requisito |
|---|---|---|---|---|
| NAV-01 | Menu do usuário com nome e email | ✅ | R | |
| NAV-02 | Navegar pelas abas Comunidades, Instituições, Vagas, Eventos, Biblioteca | ✅ | R | |
| NAV-03 | Voltar ao feed pela aba Início | ✅ | | |
| NAV-04 | Alternar tema claro / escuro | ✅ | | |
| NAV-05 | Sair da conta | ✅ | R | |
| NAV-06 | Trocar idioma pelo seletor do topo (EN / ES) e voltar | ⬜ | | |
| NAV-07 | Botão "voltar" do navegador volta para a aba anterior | ⬜ | | |
| NAV-08 | Navegação pela barra inferior no celular | ⬜ | | |
| NAV-09 | Ficar offline / online (status do perfil) | ⬜ | | |
| NAV-10 | Widgets do feed: Notícias em Saúde e Agenda carregam | ⬜ | | |
| NAV-11 | Card "Enviar feedback" abre em nova aba | ⬜ | | |
| NAV-12 | Tema escolhido continua após recarregar a página | ⬜ | | |

### 2.2 Busca global
| ID | Cenário | Status | R | Requisito |
|---|---|---|---|---|
| BUS-01 | Buscar uma pessoa e abrir o perfil dela (`busca.feature`) | ✅ | R | |
| BUS-02 | Buscar instituição e vaga | ⬜ | | INST |
| BUS-03 | Busca sem resultado; menos de 2 letras não busca | ✅ | | |
| BUS-04 | Carregar mais resultados de uma categoria (7 pessoas: mostra 6, carrega a 7ª) | ✅ | | |
| BUS-05 | Fechar os resultados ao clicar fora e com Esc | ✅ | | |

### 2.3 Notificações
| ID | Cenário | Status | R | Requisito |
|---|---|---|---|---|
| NOT-01 | Abrir o painel de notificações (`notificacoes.feature`) | ✅ | R | |
| NOT-02 | Alternar entre "Novas" e "Lidas" | ✅ | | |
| NOT-03 | Receber notificação (pedido de amizade de pessoa criada pela API) e ver o contador | ✅ | | 2C (via API) |
| NOT-04 | Clicar na notificação marca como lida e abre o perfil; recusar amizade pela notificação | ✅ | | 2C (via API) |
| NOT-05 | Limpar todas as notificações | ✅ | | |

---

## 3. Feed

### 3.1 Publicar (`feed.feature`)
| ID | Cenário | Status | R | Requisito |
|---|---|---|---|---|
| FEE-01 | Publicar um texto | ✅ | R | |
| FEE-02 | Impedir publicação sem conteúdo | ✅ | | |
| FEE-03 | Publicar com imagem (`feed-extras.feature`; upload simulado, ver nota abaixo) | ✅ | R | |
| FEE-04 | Publicar com vídeo | ⬜ | | |
| FEE-05 | Publicar galeria (várias mídias, máximo 6) e remover uma antes de publicar — feito: remover a imagem antes de publicar | ⬜ | | |
| FEE-06 | Publicar com documento PDF | ⬜ | | |
| FEE-07 | Inserir emoji no texto | ⬜ | | |
| FEE-08 | Mencionar uma pessoa | ⬜ | | 2C |
| FEE-09 | Prévia de link aparece ao colar URL e pode ser removida | ⬜ | | |
| FEE-10 | Publicar só para Conexões | ✅ | | |
| FEE-11 | Limite de 3000 caracteres | ✅ | | |
| FEE-12 | Agendar publicação (benefício Plus) | ⚠️ | | Plus |
| FEE-13 | Impulsionar publicação: abrir modal e escolher duração e orçamento | ⚠️ | | |

### 3.2 Interagir (`feed.feature`)
| ID | Cenário | Status | R | Requisito |
|---|---|---|---|---|
| FEE-20 | Editar a própria publicação | ✅ | R | |
| FEE-21 | Cancelar a edição | ✅ | | |
| FEE-22 | Excluir a própria publicação | ✅ | R | |
| FEE-23 | Curtir e remover a curtida | ✅ | R | |
| FEE-24 | Reagir com Amei / Risos / Feliz / Triste / Raiva / Uau e trocar de reação | ✅ | | |
| FEE-25 | Comentar e excluir o comentário | ✅ | R | |
| FEE-26 | Responder a um comentário | ✅ | | |
| FEE-27 | Comentário vazio não é enviado | ✅ | | |
| FEE-28 | Desativar e reativar comentários | ✅ | | |
| FEE-29 | Compartilhar no feed | ✅ | | |
| FEE-30 | Compartilhar com comentário | ⬜ | | |
| FEE-31 | Enviar publicação para um amigo pelo chat | ⬜ | | 2C |
| FEE-32 | Salvar publicação e encontrar em Itens salvos (`itens-salvos.feature`) | ✅ | | |
| FEE-33 | Abrir feed de uma hashtag | ✅ | | |
| FEE-34 | Alternar "Para você" / "Seguindo" (e lembrar a escolha) | ✅ | | |
| FEE-35 | Carregar mais publicações ao rolar a página | ⬜ | | |
| FEE-36 | Denunciar publicação de outra pessoa | ⬜ | | 2C |
| FEE-37 | Bloquear o autor de uma publicação | ⬜ | | 2C |
| FEE-38 | Estatísticas: visualizações do perfil e impressões | ⬜ | | |
| FEE-39 | Anúncio patrocinado no feed: abrir, ocultar, denunciar | ⬜ | | ADM |

---

## 4. Perfil

### 4.1 Meu perfil (`perfil.feature`)
| ID | Cenário | Status | R | Requisito |
|---|---|---|---|---|
| PER-01 | Abrir o próprio perfil | ✅ | R | |
| PER-02 | Abas Sobre, Amigos, Fotos, Eventos, Livros/Artigos | ✅ | | |
| PER-03 | Editar a bio (e restaurar) | ✅ | R | |
| PER-04 | Nome obrigatório | ✅ | | |
| PER-05 | CPF inválido | ✅ | | |
| PER-06 | Telefone inválido | ✅ | | |
| PER-07 | Data de nascimento no futuro / menor de idade | ✅ | | |
| PER-08 | URL personalizada: tamanho (3–30) — "endereço já usado" fica para depois | ✅ | | |
| PER-09 | Número do conselho só com dígitos (Brasil) (`perfil-detalhes.feature`) | ✅ | | |
| PER-10 | Trocar foto e banner (recorte de imagem) — precisa do upload real (armazenamento S3) | ⬜ | | |
| PER-11 | Preencher CEP e cidade automaticamente; CEP inexistente avisa (ViaCEP simulado) | ✅ | | |
| PER-12 | Adicionar / remover formação, experiência, cursos, idiomas | ✅ | R | |
| PER-13 | Adicionar / remover competências e links sociais | ✅ | | |
| PER-14 | Adicionar vínculo com instituição | ⬜ | | INST |
| PER-15 | Ver currículo | ✅ | R | |
| PER-16 | Lista de leitura: adicionar e remover livro/artigo; título obrigatório | ✅ | | |
| PER-17 | Aba Fotos mostra imagens publicadas | ✅ | | |
| PER-18 | Quem viu meu perfil | ⬜ | | 2C |
| PER-19 | Pedir verificação de perfil (documento + selfie) | ⚠️ | | |
| PER-20 | Recomendações: escrever, ver e excluir | ⬜ | | 2C |

### 4.2 Perfil de outra pessoa e relacionamentos
| ID | Cenário | Status | R | Requisito |
|---|---|---|---|---|
| REL-01 | Abrir perfil público de outro usuário e suas abas | ✅ | R | 2C |
| REL-02 | Enviar pedido de amizade, aceitar, desfazer (+ cancelar, recusar, aceitar recebido) | ✅ | R | 2C |
| REL-03 | Seguir e deixar de seguir | ➖ não se aplica: pessoas só têm amizade; "Seguir" existe só para instituições e eventos | | 2C |
| REL-04 | Cartão ao passar o mouse sobre o nome | ✅ | | 2C |
| REL-05 | Enviar mensagem a partir do perfil (e aviso para quem não é amigo) | ✅ (em `chat.feature`) | R | 2C |
| REL-06 | Denunciar e bloquear perfil | ✅ | | 2C |
| REL-07 | Perfil privado / só amigos esconde os dados | ✅ | | 2C |

---

## 5. Configurações (`configuracoes.feature`)
| ID | Cenário | Status | R | Requisito |
|---|---|---|---|---|
| CFG-01 | Abrir configurações (nome e email) | ✅ | R | |
| CFG-02 | Navegar pelas seções | ✅ | | |
| CFG-03 | Status da verificação em duas etapas | ✅ | | |
| CFG-04 | Senha: campos obrigatórios e confirmação diferente | ✅ | | |
| CFG-05 | Senha: senha atual errada e nova senha curta | ✅ | | |
| CFG-06 | Senha: alterar com sucesso e entrar com a nova | ⬜ | R | CD |
| CFG-07 | Ativar 2FA com o código do autenticador e desativar | ⬜ | | CD |
| CFG-08 | Confirmar email: aviso, reenviar código, código inválido e vazio (`confirmacao-email.feature`, conta nova) | ✅ | | CD |
| CFG-09 | Mudar visibilidade do perfil (e restaurar) | ✅ | R | |
| CFG-10 | Ligar / desligar sugestões do Plus (e restaurar) | ✅ | | |
| CFG-11 | Mudar idioma da conta para EN / ES (e voltar) | ✅ | R | |
| CFG-12 | Exportar meus dados (download conferido e apagado) | ✅ | | |
| CFG-13 | Excluir conta: validações (senha e "EXCLUIR"), exclusão bloqueada na rede | ✅ | | |
| CFG-14 | Excluir conta de verdade | ⬜ | | CD |
| CFG-15 | Acessibilidade: tamanho da fonte e modo daltônico (hoje só mostra um alerta) | ✅ | | |
| CFG-16 | Idioma e privacidade mostram o valor salvo na conta | ✅ | | |

---

## 6. Comunidades
| ID | Cenário | Status | R | Requisito |
|---|---|---|---|---|
| COM-01 | Abrir a tela de Comunidades e pesquisar na barra lateral | ✅ | R | |
| COM-02 | Abas da tela (Seu Feed / Descobrir / Perto de você) | ✅ | | |
| COM-03 | Criar comunidade (e preencher com um modelo pronto) | ✅ | R | |
| COM-04 | Criar comunidade: validações (sem nome, descrição ou segmento) | ✅ | | |
| COM-05 | Abrir a página da comunidade e suas abas | ✅ | R | |
| COM-06 | Publicar dentro da comunidade | ✅ | R | |
| COM-07 | Aprovar publicação pendente (comunidade moderada) | ✅ | | 2C |
| COM-08 | Enviar e excluir arquivo da comunidade | ✅ (envio para o armazenamento simulado) | | |
| COM-09 | Editar configurações: nome e aprovação (+ validação sem nome); foto e banner precisam do S3 | ✅ | | |
| COM-10 | Adicionar e remover administrador | ✅ | | 2C |
| COM-11 | Compartilhar link da comunidade | ✅ | | |
| COM-12 | Entrar e sair de uma comunidade | ✅ | | 2C |
| COM-13 | Excluir comunidade | ✅ | | |

## 7. Instituições
| ID | Cenário | Status | R | Requisito |
|---|---|---|---|---|
| INS-01 | Diretório: listar, filtrar por categoria, buscar | ✅ | R | |
| INS-02 | Seguir instituição pelo diretório | ✅ + seguir e deixar de seguir pela página | | |
| INS-03 | Criar instituição (logo, banner, administradores) | ✅ nome, tipo, porte, site, descrição (logo/banner passam pelo recorte de imagem e o upload precisa de S3; administradores ficam para o bloco de Equipe) | R | |
| INS-04 | Criar instituição: validações | ✅ sem nome, sem tipo, CNPJ inválido, sem declaração | | |
| INS-05 | Abrir página da instituição e suas abas | ✅ abas por tipo (ensino, hospital, laboratório, farmácia, indústria, plano de saúde); opções do dono só para quem administra | | INST |
| INS-06 | Publicar como instituição | ✅ | | INST |
| INS-07 | Editar perfil da instituição e endereço (slug) | ✅ nome; nome em branco e CNPJ inválido; página verificada pede confirmação e perde o selo; URL personalizada (salvar, abrir pelo endereço, curta demais, já usada). Logo/banner: precisa de S3 | R | INST |
| INS-08 | Links compartilháveis: adicionar e remover | ⚠️ só aparecem com o plano institucional ativo (pago ou teste grátis); fica para quando o teste grátis for liberado para os testes | | INST |
| INS-09 | Equipe: adicionar/remover admin, mudar papel, revogar convite | ✅ convidar, cancelar convite, aceite (pela outra pessoa), mudar papel, administrador exige 2FA, remover | R | INST + 2C |
| INS-10 | Transferir propriedade e sair da equipe | ✅ transferir para um administrador; dono não tem "Sair"; editor só vê a equipe e sai dela | | INST + 2C |
| INS-11 | Histórico de auditoria | ✅ criou a página, convidou, entrou na equipe, removeu | | INST |
| INS-11b | Funcionários (nas configurações) | ✅ registrar sem perfil e remover | | INST |
| INS-12 | Verificação da instituição (email ou documentos) | ✅ pedir pelo e-mail institucional (código fixo de teste gravado pelo banco local, porque o e-mail não sai localmente); código errado; e-mail gratuito; sem e-mail; Receita indisponível sem CNPJ conferido; aprovado (ganha o selo) e recusado (mostra o motivo). Documentos: precisa de S3. Código pela Receita: depende da consulta externa de CNPJ | R | INST |
| INS-13 | Reivindicar instituição já existente / contestar | ✅ reivindicar (vai para análise), página verificada não pode ser reivindicada, dono vê a reivindicação e o histórico, reivindicação aprovada passa a página para mim. ⚠️ Contestar: só existe na janela de 7 dias, que exige prova forte pela Receita | | 2C |
| INS-14 | Insights e relatório (imprimir) | ⬜ | | INST |
| INS-15 | Campi e salas: adicionar e excluir | ✅ campus (adicionar, remover, sem nome), sala num campus com capacidade (adicionar, remover), visitante não cadastra. ⚠️ Campus novo na escolha da sala: bug B-11 (pulado) | R | INST |
| INS-16 | Cursos: criar, professores, disciplinas, excluir | ✅ adicionar (todos os campos), sem nome, editar, excluir; professor por nome e com perfil vinculado, remover, sem nome; grade por semestre (adicionar, remover, sem semestre); visitante só vê | R | INST |
| INS-17 | Agenda / ensalamento: horários, células, reservas | ✅ campus e sala pelas abas da grade; gerar horários 07h–23h (16) e gerar de novo sem duplicar; renomear e remover horário (some com as aulas); aula com cor na grade; cada sala com a sua grade; agendamentos do mês (adicionar, sem título/horário, editar, remover, trocar de mês); visitante só vê grade e agendamentos. ⚠️ Visitante renomeando horário: bug B-12 (pulado) | R | INST |
| INS-18 | Eleições: criar, chapas, mudar status, votar, excluir | ✅ (ficam na aba Votações da atlética; a atlética é criada pela API) página não verificada não cria; criar, sem título, editar, excluir; chapa com número, descrição e candidatos, candidato com perfil vinculado, chapa sem nome, candidato sem nome, remover chapa; abrir votação; encerrar mostra votos e a chapa vencedora (o voto é da outra pessoa, vinculada à instituição pela API); quem não é vinculado não vota nem vê o resultado parcial. ⚠️ Clicar em "Votar" pela tela não é coberto: exige a instituição nas atribuições do perfil, e o perfil da conta de teste não é alterado | R | INST |
| INS-19 | Vagas da instituição: criar, pausar, candidatos, excluir | ✅ pela aba Vagas da página: aviso quando a página não é verificada; publicar (descrição, requisitos, modalidade, contrato), sem título, editar, fechar e reabrir, excluir; ver candidatos e mudar o status; vaga sem candidatos; candidatar-se pela página com mensagem e desistir no prompt; papéis Recrutador (gerencia) e Editor (não gerencia) | R | INST |
| INS-20 | Listas, corpo clínico e equipe da instituição | ✅ hospital (aba Atendimento): especialidades e convênios (adicionar, remover, item sem nome); corpo clínico (adicionar com especialidade e registro, campos limpos, remover, sem nome) — só liberado com a página verificada (aviso do site); laboratório (Exames), farmácia (Serviços), indústria (Produtos) e operadora (Rede credenciada) com descrição; visitante só vê. A equipe já está no bloco 2 | R | INST |
| INS-21 | Organograma: adicionar, editar e excluir cargo | ✅ adicionar cargo com pessoa, sem cargo (erro "Informe o cargo."), subordinado dentro do superior, editar, vincular o perfil de uma pessoa da plataforma, excluir leva junto os subordinados, "Reporta a" sem o próprio cargo nem os de baixo, visitante só vê | R | INST |
| INS-22 | Arquivos: enviar e excluir | ✅ aba Arquivos: enviar (o envio ao S3 é simulado; o registro do arquivo é real), ver nome e quem enviou, remover; visitante só vê | R | INST |
| INS-23 | Números de registro: adicionar, filtrar, ativar/desativar | ✅ matrículas (só instituição de ensino, em Configurações): cadastrar várias (uma por linha, em ordem), repetida não duplica, em branco não envia, mais de 50 caracteres recusada, desativar e reativar, buscar (por número e por nome), páginas de 10, matrícula informada por uma pessoa mostra nome e curso; hospital não tem a opção | R | INST |
| INS-24 | Atlética: criar, página, organograma, fotos, arquivos, excluir | ✅ criar (modalidade e descrição), sem nome, editar, gestor da plataforma, excluir; janela da atlética: publicar no feed, organograma (cargo, subordinado, excluir), arquivo e foto (envio ao S3 simulado); visitante só vê; gestor edita mas não exclui. Logo e capa não cobertos (passam pelo recorte de imagem). ⚠️ Excluir atlética deixa publicações e dados órfãos: bug B-14 (pulado) | R | INST |
| INS-25 | Avaliações: avaliar, marcar útil, denunciar, excluir | ✅ avaliar com nota e comentário, sem nota (aviso e nada enviado), avaliar de novo atualiza (não duplica), média com a avaliação de outra pessoa, remover a minha, denunciar a de outra pessoa (sem "Denunciar" na minha). "Marcar útil" não existe no site. ⚠️ Dono avaliando a própria instituição: bug B-15 (pulado); avaliações órfãs ao excluir a instituição: bug B-13 | R | 2C |
| INS-26 | Período de teste (trial) do plano da instituição | ⚠️ | | INST |
| INS-27 | Excluir instituição | ⚠️ só o admin da plataforma exclui; testado que o dono não vê a opção (a exclusão em si roda na limpeza de todos os cenários de instituição) | | INST |

## 8. Vagas
| ID | Cenário | Status | R | Requisito |
|---|---|---|---|---|
| VAG-01 | Listar vagas e filtrar por categoria, profissão e busca | ✅ (busca pelo nome do hospital: ❌ bug B-07, cenário `@skip`) | R | |
| VAG-02 | Candidatar-se a uma vaga (com currículo anexo) | ✅ com mensagem (anexar currículo: ❌ bug B-09, cenário `@skip`) | R | INST |
| VAG-03 | Candidatura: validações | ✅ vaga fechada com a tela aberta; vaga da própria instituição | | |
| VAG-04 | Minhas candidaturas: ver e desistir | ✅ ver, retirar, aprovada não retira, vaga encerrada | | |
| VAG-05 | Gerenciar vagas: criar, editar, pausar, excluir | ✅ + convites sem instituição/não verificada, validações e limite de 3 vagas do plano grátis | R | INST |
| VAG-06 | Gerenciar candidatos: mudar status | ✅ | | INST + 2C |

> **Como os testes de Vagas conseguem uma instituição verificada:** a verificação real depende de
> análise humana. A "recrutadora" (conta descartável) recebe pelo banco **local** a permissão de admin
> da plataforma só enquanto verifica e, no fim, apaga as instituições "[Automação]" pelo próprio site
> (`cypress/plugins/banco.js`, recusa qualquer banco ou site fora de localhost).

## 9. Eventos e ingressos
| ID | Cenário | Status | R | Requisito |
|---|---|---|---|---|
| EVE-01 | Abas, busca, lista "Você organiza", arquivados (`eventos.feature`) | ✅ | R | |
| EVE-02 | Criar evento presencial e online com imagem (imagem simulada: sem S3) | ✅ | R | |
| EVE-03 | Criar evento: validações (campos obrigatórios, ingressos sem preço) e prévia da taxa de 7% | ✅ | | |
| EVE-04 | Ver detalhes e confirmar participação; evento online mostra a transmissão | ✅ | R | 2C |
| EVE-05 | Editar e excluir evento | ✅ | R | |
| EVE-06 | Excluir evento com ingressos vendidos (aviso extra) | ⚠️ precisa de um pedido pago (pagamento real) | | 2C |
| EVE-07 | Comprar ingresso: resumo, limite de ingressos, meia sem comprovante e chegar à tela de pagamento (resposta do pagamento simulada, nenhum pedido criado) | ✅ | R | 2C |
| EVE-08 | Enviar comprovante de pagamento | ⚠️ precisa do S3 e de pagamento real | | |
| EVE-09 | Gerenciar ingressos: vendas e pedidos | ❌ bug B-06 (cenário pronto, marcado `@skip`); aprovar/rejeitar comprovante e reembolso precisam de pagamento real | | |
| EVE-10 | Relatório de participantes | ➖ não há como chegar a essa tela pelo site (nenhum botão chama `showParticipantsPage`) | | |
| EVE-11 | Meus ingressos no perfil | ✅ | | |
| EVE-12 | Evento aparece na Agenda do feed | ✅ | | 2C |
| EVE-13 | Salvar evento e vê-lo em Itens salvos (pendência do SAL-02) | ✅ | | 2C |

## 10. Biblioteca
| ID | Cenário | Status | R | Requisito |
|---|---|---|---|---|
| BIB-01 | Abrir, seções (Todos, Estudos de caso, Trabalhos acadêmicos, Meus envios), contadores, cartões e busca (`biblioteca.feature`, lista simulada) | ✅ | R | |
| BIB-02 | Enviar trabalho (envio simulado: o real precisa do S3) | ✅ | R | |
| BIB-03 | Enviar trabalho: sem título, tipo escolar só para trabalho escolar, arquivo que não é PDF/DOCX (recusa real do servidor) | ✅ | | |

## 11. Chat
| ID | Cenário | Status | R | Requisito |
|---|---|---|---|---|
| CHA-01 | Abrir e fechar o chat; amigo nos contatos | ✅ | R | |
| CHA-02 | Iniciar conversa e enviar mensagem; receber resposta sem recarregar; prévia na lista | ✅ | R | 2C |
| CHA-03 | Editar, excluir, responder e reagir a mensagem | ✅ (com contorno do bug B-04) | | 2C |
| CHA-04 | Enviar foto e arquivo (e áudio) | ⚠️ precisa do armazenamento S3 (não existe no ambiente local) | | 2C |
| CHA-05 | Contador de não lidas | ✅ | | 2C |
| CHA-05b | Indicador "digitando..." | ⚠️ precisa de um segundo navegador conectado por socket | | 2C |
| CHA-06 | Criar grupo, editar nome e descrição (foto: precisa do S3) | ✅ | R | 2C |
| CHA-07 | Adicionar e remover participante do grupo | ✅ | | 2C |
| CHA-08 | Link de convite: copiar, redefinir, entrar pelo link | ✅ | | 2C |
| CHA-09 | Sair do grupo e apagar o grupo da lista | ✅ | | 2C |
| CHA-10 | Excluir conversa | ➖ não se aplica a conversa 1:1: o site só deixa apagar grupo depois de sair dele (coberto em CHA-09) | | 2C |
| CHA-11 | Silenciar e reativar conversa | ✅ | | 2C |
| CHA-12 | "Dados da mensagem" (quem leu, no grupo) | ⚠️ benefício do Plus | | 2C |

## 12. Itens salvos
| ID | Cenário | Status | R | Requisito |
|---|---|---|---|---|
| SAL-01 | Abrir Itens salvos e alternar abas (`itens-salvos.feature`) | ✅ | | |
| SAL-02 | Salvar e remover publicação (pelo feed e pela tela) — evento fica para a fase 4 | ✅ | | |

## 13. Carteira, planos e anúncios
| ID | Cenário | Status | R | Requisito |
|---|---|---|---|---|
| CAR-01 | Abrir carteira (Gerenciar Ingressos) e ver saldo, saques e movimentações vazios; áreas de admin ocultas; abrir/recolher o formulário de saque (`carteira.feature`) | ✅ | R | |
| CAR-02 | Solicitar saque: validações da tela (sem valor, abaixo de R$ 20, sem PIX — nada é enviado) e do servidor (PIX inválido, saldo insuficiente — nada é criado). Saque aceito nunca é feito: conta com saldo zero e valor acima do saldo conferido antes do envio | ✅ | R | |
| PLA-01 | Abrir planos e alternar mensal / anual | ⬜ | | |
| PLA-02 | Escolher plano e chegar à confirmação | ⚠️ | | |
| PLA-03 | Mostrar confirmação de leitura no chat (benefício Plus) | ⚠️ | | Plus |
| ANU-01 | Abrir gerenciador de anúncios | ⬜ | | |
| ANU-02 | Criar campanha: validações e estimativa de público | ⬜ | | |
| ANU-03 | Adicionar e excluir criativo | ⬜ | | |
| ANU-04 | Ver métricas e excluir campanha | ⬜ | | |

## 14. Denúncias, desistências e ajuda
| ID | Cenário | Status | R | Requisito |
|---|---|---|---|---|
| MOD-01 | Abrir "Denúncias e decisões" e alternar abas | ⬜ | | |
| MOD-02 | Recorrer de uma decisão | ⬜ | | ADM |
| MOD-03 | Desistir de uma compra: listar e confirmar | ⚠️ | | |
| AJU-01 | Página Ajuda e Suporte (atalhos, termos e políticas, voltar ao início) e Central de Ajuda: seções, fechar pelo X e pelo rodapé (`ajuda.feature`) | ✅ | R | |
| AJU-02 | Relatar um problema: envio com tipo, mensagem, nome e e-mail da conta; mensagem curta/vazia barrada sem envio; cancelar e reabrir limpa o formulário. Os relatos "[Automação]" são apagados do banco local no fim do cenário | ✅ | R | |
| AJU-03 | Central de Proteção contra Golpes: seções, fechar pelo X e pelo rodapé | ✅ | | |

## 15. Administração (só conta admin)
| ID | Cenário | Status | R | Requisito |
|---|---|---|---|---|
| ADM-01 | Menu de administração só aparece para admin | ⬜ | R | ADM |
| ADM-02 | Gestão de usuários: buscar, detalhar, excluir | ⬜ | | ADM + CD |
| ADM-03 | Fila de verificação de perfil: aprovar e rejeitar | ⬜ | | ADM + 2C |
| ADM-04 | Fila de verificação de instituições | ⬜ | | ADM + INST |
| ADM-05 | Fila de moderação: decidir denúncia e recurso | ⬜ | | ADM + 2C |
| ADM-06 | Revisão de anúncios: aprovar e rejeitar criativo | ⬜ | | ADM |
| ADM-07 | Carteira admin: saques, receita e conciliação | ⬜ | | ADM |

---

## 16. Regressão transversal (vale para o site todo)
| ID | Cenário | Status | R | Requisito |
|---|---|---|---|---|
| TRV-01 | Smoke em celular (375 px): login, feed, navegação inferior | ⬜ | R | |
| TRV-02 | Smoke em inglês e espanhol (textos traduzidos, sem chaves `xxx.yyy`) | ⬜ | | |
| TRV-03 | Smoke no tema escuro | ⬜ | | |
| TRV-04 | Sessão expirada leva de volta ao login | ⬜ | | |
| TRV-05 | API: ação sem login responde 401 | ⬜ | | API |
| TRV-06 | API: POST sem cabeçalho Origin é bloqueado (CSRF, 403) | ⬜ | | API |
| TRV-07 | Acessibilidade básica (axe) nas telas principais | ⬜ | | |

---

## O que é preciso preparar

1. **Segunda conta de teste** (2C): libera chat, amizades, seguir, menções, denúncias, notificações e recomendações.
   Pode ser criada pelo próprio teste via API, como o `conta.feature` já faz.
2. **Conta administradora** (ADM): o HealphHub marca admin no banco (`is_platform_admin`). Precisa ser liberada
   uma vez no banco local.
3. **Instituição de teste** (INST): criada pela conta de teste no começo da fase de Instituições/Vagas.
4. **Contas descartáveis** (CD): para trocar senha, ativar 2FA e excluir conta sem estragar a conta principal.
5. **Pagamentos** (⚠️): só até a tela de pagamento/confirmação. Nenhuma compra, saque ou assinatura é concluída.
6. **Limites de requisição do backend**: a suíte passa bem de 300 requisições em 15 min (cada cenário logado
   recarrega a página inteira). Suba o servidor local com os tetos maiores (só valem fora de produção):

   ```powershell
   Set-Location ..\healphhub-new-main\backend; $env:API_RATE_LIMIT_MAX="5000"; $env:AUTH_RATE_LIMIT_MAX="100"; node server.js
   ```

7. **Upload de arquivos**: o ambiente local não tem armazenamento (S3), então o envio de imagem é simulado
   por padrão (a tela, a publicação e a exibição são reais; só a resposta do upload é fixa). Com o
   armazenamento configurado, rode com `--expose uploadReal=true` para usar o upload de verdade.
8. **Serviços externos**: a busca de CEP (ViaCEP) é simulada nos testes; sem SMTP local, nenhum email sai
   (o código de confirmação só aparece no log do servidor).

## Evidências

Todo cenário gera evidência no Allure: os passos do Gherkin numerados, um print ao fim de cada passo
(`--expose evidencia=step`, padrão), print automático na falha e o vídeo da feature.

## Bugs encontrados pela automação

| # | Onde | Problema | Status |
|---|---|---|---|
| B-01 | Itens salvos | Remover um item **na própria tela** de itens salvos só desmarca o ícone; o card continua na lista até reabrir a tela (`saved-items.js` redesenha com o cache antigo). | Aberto |
| B-02 | Página 404 | Em endereço com subpasta que não existe (ex.: `/in/usuario-inexistente`), a 404 aparece **sem estilo e sem tradução**: `404.html` carrega `assets/css/tailwind.css` e `assets/js/i18n.js` por caminho relativo, que vira `/in/assets/...` (404). Correção sugerida: usar `/assets/...`. | Aberto |
| B-03 | Excluir conta | Quem é **dono de um grupo do chat** não consegue excluir a própria conta: erro 500 (`conversations_owner_id_fkey` — a cascata em `services/users.js` não trata `conversations.owner_id`). Correção sugerida: passar a posse do grupo (ou zerar `owner_id`) antes de apagar o usuário. Na automação, a pessoa descartável sai dos grupos antes de apagar a conta. | Aberto |
| B-04 | Chat | Clicar em **"Reagir"** ou **"Editar"** numa mensagem **fecha a gaveta do chat**: o clique redesenha a lista de mensagens e o "clicar fora fecha o chat" (`ui-shell.js`) vê o botão já fora da página. Correção sugerida: ignorar cliques cujo alvo não está mais na página (`!event.target.isConnected`). Na automação, a gaveta é reaberta para seguir o fluxo. | Aberto |
| B-05 | Chat | Numa conversa **nova e ainda vazia** (aberta pelos contatos), silenciar mostra "Conversa silenciada." mas o **sino não muda** — o ícone lê o estado da lista de conversas, onde ela ainda não aparece. | Aberto |
| B-06 | Gerenciar Ingressos | A tela **sempre** mostra "Não foi possível carregar as vendas agora.": `GET /api/web/events/mine/sales` dá erro 500 (`operator does not exist: integer = boolean`). Em `services/events.js` (`listMineSales`) a consulta usa `e.sell_tickets = true`, mas a coluna `events.sell_tickets` é `INTEGER`. Correção sugerida: `e.sell_tickets = 1` (ou `<> 0`). Cenário pronto em `eventos.feature`, marcado `@skip @bug-B-06`. | Aberto |
| B-07 | Vagas (busca) | O campo diz "Buscar hospital, universidade ou cidade...", mas a busca só olha o **título da vaga e a modalidade** (`filterMarketplace` em `assets/js/marketplace.js`). Buscar pelo nome do hospital não acha nenhuma vaga dele. Correção sugerida: guardar o nome da instituição (e a cidade) no cartão (`data-institution`) e incluí-los na comparação. Cenário pronto em `vagas.feature`, marcado `@skip @bug-B-07`. | Aberto |
| B-08 | Excluir instituição | Apagar uma instituição **não apaga as notificações dela** (`deleteInstitution` em `services/institutions/core.js` não limpa `notifications`). Quem recebeu "página verificada" ou "candidatura aprovada" fica com uma notificação **com o nome em branco** (ex.: "Sua candidatura em  foi aprovada! 🎉"). Correção sugerida: na cascata, `DELETE FROM notifications WHERE entity_type = 'institution' AND entity_id = ?`. Na automação, a limpeza de Vagas apaga essas notificações órfãs da conta de teste pelo banco local. | Aberto |
| B-09 | Vagas (candidatura) | A janela de candidatura pede nome, e-mail, telefone, CRM, **currículo** e autorização, mas só a **mensagem** é enviada (`handleApplicationSubmit` em `assets/js/marketplace.js`). O currículo anexado nunca chega à instituição, e a caixa de autorização não é obrigatória. Correção sugerida: enviar o currículo (upload) junto com a candidatura, ou tirar da janela os campos que não são usados. Cenário pronto em `vagas.feature`, marcado `@skip @bug-B-09`. | Aberto |
| B-10 | Excluir conta (admin) | Um admin da plataforma que já **excluiu a conta de alguém** não consegue mais excluir a **própria** conta: erro 500 (`admin_audit_log_admin_user_id_fkey` — a cascata em `performAccountDeletionCascade`, `services/users.js`, não trata o registro de ações do admin). Encontrado ao limpar sobras de testes em 08/12/2026: a conta auxiliar descartável ficou no banco local, sem admin. Correção sugerida: manter o histórico com `admin_user_id` nulo (ou `ON DELETE SET NULL`) antes de apagar o usuário. | Aberto |
| B-11 | Instituições (Ensalamento) | Depois de **adicionar um campus**, a escolha de campus da nova sala continua só com "Sem campus": o campus novo só aparece **recarregando a página**. `handleAddInstitutionCampus` (`assets/js/institutions-campuses.js`) recarrega só a lista de campus; as opções do campo `#institutionRoomCampusInput` são montadas em `loadInstitutionRooms`. Correção sugerida: depois de adicionar (ou remover) um campus, atualizar também as opções da sala (ex.: `campusSelect.innerHTML = renderInstitutionCampusOptionsHTML(...)`). Cenário pronto em `instituicoes-ensino.feature`, marcado `@skip @bug-B-11`. | Aberto |
| B-12 | Instituições (Ensalamento) | Na grade de aulas fixas, **quem só visita a página** clica no horário (ex.: "07:00 - 08:00") e ele vira um **campo de edição**; ao sair do campo o site tenta salvar e a API recusa (403). Em `renderInstitutionSchedule` (`assets/js/institutions-schedule.js`) o `onclick="startRenameInstitutionScheduleSlot(...)"` do rótulo do horário não confere se é admin (os botões de lápis e lixeira conferem). Correção sugerida: só colocar o `onclick` (e o "Clique para renomear") no rótulo quando `isAdmin`. Cenário pronto em `instituicoes-ensalamento.feature`, marcado `@skip @bug-B-12`. | Aberto |
| B-13 | Instituições (Avaliações) | **Excluir uma instituição não apaga as avaliações dela** nem as denúncias dessas avaliações: as linhas de `reviews` (`target_type = 'institution'`) e `review_reports` ficam órfãs no banco e continuam no "baixar meus dados" de quem avaliou. A exclusão em `services/institutions/core.js` apaga tudo da instituição menos isso. Correção sugerida: na mesma transação, apagar `review_reports` das avaliações da instituição e depois `reviews WHERE target_type = 'institution' AND target_id = ?`. Contorno nos testes: a conta de teste apaga as próprias avaliações no fim de cada cenário. | Aberto |
| B-14 | Instituições (Atlética) | **Excluir uma atlética não apaga o que é dela**: `deleteAthletics` (`services/institutions/athletics.js`) só apaga os gestores e a atlética, deixando órfãos o organograma, os arquivos, as fotos, as votações (com chapas e votos) e as **publicações do feed da atlética**, que continuam no site (ex.: na aba "Seguindo" de quem publicou). Excluir a instituição também não apaga essas publicações (só apaga `posts` com `institution_id`; as da atlética têm só `athletics_id`). Correção sugerida: em `deleteAthletics`, apagar na mesma transação votos, candidatos, chapas, votações, cargos, arquivos, fotos e publicações (`posts` e `post_likes`) da atlética; na exclusão da instituição, apagar também os `posts` das atléticas dela. Cenário pronto em `instituicoes-atletica.feature`, marcado `@skip @bug-B-14`. Contorno nos testes: a conta de teste apaga as próprias publicações da atlética no fim do cenário. | Aberto |
| B-15 | Instituições (Avaliações) | **Quem administra a página consegue avaliar a própria instituição** (e puxar a média para cima): o formulário aparece para qualquer pessoa logada (`renderInstitutionReviewsSection`, `assets/js/reviews.js`) e `upsertReview` (`services/reviews.js`) não confere se quem avalia é da equipe da instituição. Correção sugerida: recusar (403) quando o avaliador está em `institution_admins` da instituição e não mostrar o formulário quando `isAdmin`. Cenário pronto em `instituicoes-arquivos-avaliacoes.feature`, marcado `@skip @bug-B-15`. | Aberto |
| B-16 | Banco (subir do zero) | **O HealphHub não sobe num banco novo quando o Postgres responde em português** (erro `coluna "id" não existe` no boot). `db.run` (`backend/utils/db.js`) tenta `INSERT ... RETURNING id` e, em tabela sem coluna `id` (ex.: `schema_migrations`, tabelas de junção), só refaz sem o `RETURNING` se a mensagem do erro bater com o texto em inglês `column "id" does not exist`. Com o Postgres em pt-BR (`lc_messages`) a mensagem é `coluna "id" não existe`, o contorno não acontece e o boot aborta; o mesmo vale para qualquer INSERT em tabela sem `id`. Achado ao simular a esteira CI/CD num banco vazio local. Correção sugerida: comparar o código do erro em vez do texto (`err.code === '42703'`, "undefined_column") nos dois `catch` de `db.run`. Na esteira (Postgres oficial do Docker, em inglês) não acontece. | Aberto |

## Ordem sugerida

| Fase | Módulos | Situação |
|---|---|---|
| 1 | Navegação, Feed (básico), Perfil (básico), Configurações (básico) | ✅ 35/35 passando (suíte toda: 82/82 em 07/12/2026) |
| 2 | Busca, Notificações, Itens salvos, Páginas públicas, Perfil e Configurações (validações) | ✅ concluída (suíte toda: 171/171 em 07/12/2026). Ficaram para fases seguintes: BUS-02, PUB-09 e PER-14 (precisam de instituição), PER-10 (precisa do upload real) |
| 3 | Segunda conta → Relacionamentos, Chat, Comunidades | ✅ Relacionamentos 15/15, Chat 18/18 e Comunidades 21/21 (cada um rodou 2+ vezes seguidas em 07–08/12/2026). Suíte toda: 225/225 em 08/12/2026 |
| 4 | Eventos, Vagas, Biblioteca | ✅ Biblioteca 11/11, Eventos 24/24 (+1 pulado pelo bug B-06) e Vagas 26/26 (+2 pulados pelos bugs B-07 e B-09). Suíte toda: 286 passando + 3 pulados, 0 falhas, em 08/12/2026. Instituição verificada para Vagas: admin temporário de uma pessoa descartável pelo banco local (decisão do usuário). Para a suíte inteira, o servidor local precisa de `API_RATE_LIMIT_MAX=20000` e `AUTH_RATE_LIMIT_MAX=300` |
| 5 | Instituições (o módulo maior) | ✅ Bloco 1 (diretório, seguir, criar, validações, abas por tipo, publicar, opções do dono): 21/21 em 08/12/2026. Bloco 2 (perfil, URL personalizada, equipe, transferência, histórico, funcionários): 17/17 em 08/12/2026 — para virar administradora/dona a pessoa descartável recebe a marcação de 2FA pelo banco local, só durante o cenário. Suíte toda: 324 passando + 3 pulados, 0 falhas. Bloco 3 (verificação e reivindicação): 11/11 em 08/12/2026; suíte toda: 335 passando + 3 pulados, 0 falhas. Bloco 4 (campus, salas, cursos, professores e grade): 14/14 + 1 pulado (B-11) em 08/12/2026; suíte toda: 349 passando + 4 pulados, 0 falhas. Bloco 5 (ensalamento: grade, horários, aulas e agendamentos do mês; votações da atlética): ensalamento 14/14 + 1 pulado (B-12), votações 13/13 em 08/12/2026; suíte toda: 376 passando + 5 pulados, 0 falhas. Bloco 6 (vagas pela página, listas e corpo clínico, organograma): vagas 12/12, listas 11/11, organograma 8/8 em 08/12/2026; suíte toda: 407 passando + 5 pulados, 0 falhas. Bloco 7 (arquivos e avaliações, matrículas, atlética): arquivos/avaliações 8/8 + 1 pulado (B-15), matrículas 9/9, atlética 11/11 + 1 pulado (B-14) em 08/12/2026; suíte toda: 435 passando + 7 pulados, 0 falhas. Fase concluída; fora dela ficam só o período de teste do plano (INS-26, pagamento) e a exclusão pelo admin (INS-27) |
| 6 | Carteira, Planos, Anúncios, Denúncias, Ajuda | 🔄 Bloco 1 (Ajuda e Carteira): 16/16 em 08/12/2026; suíte toda: 451 passando + 7 pulados, 0 falhas. A limpeza agora também apaga as mensagens de contato dos testes (Relatar um Problema e contato.html). Blocos 2–4 (Planos, Anúncios, Denúncias) ficaram para depois, por decisão do usuário |
| 7 | Administração e regressão transversal (celular, idiomas, API) | ⬜ |
| 8 | Esteira CI/CD (abaixo) | 🔄 workflow pronto e simulado localmente (08/12/2026); falta publicar no GitHub e cadastrar `HEALPHHUB_REPO` e `HEALPHHUB_TOKEN`. A simulação revelou corridas nos testes com os menus (animação de 180 ms) e com os avisos (4 s), escondidas pelos prints a cada passo, já corrigidas; e o bug B-16 |

## Esteira CI/CD (a fazer)

| ID | Item | Status |
|---|---|---|
| CI-01 | Projeto da automação no Git (GitHub) com `.gitignore` (sem `cypress.env.json`, vídeos, prints, relatórios) | 🔄 pronto para enviar: falta o usuário criar o repositório e publicar (passo a passo em [ci-cd.md](ci-cd.md)) |
| CI-02 | Workflow do GitHub Actions: sobe Postgres + backend do HealphHub, instala dependências e roda o Cypress no Chrome (`.github/workflows/e2e.yml`) | ✅ escrito e simulado localmente num banco vazio em 08/12/2026: suíte completa 449/451 na 1ª rodada (as 2 falhas eram corridas nos testes, corrigidas) e regressão 104/104 em 3 min |
| CI-03 | Conta de teste criada pela própria esteira (banco limpo a cada execução) — `scripts/ci/criar-conta-de-teste.js` sorteia e-mail e senha a cada execução, então não há credencial da conta nos *Secrets* (só o token de leitura do HealphHub) | ✅ |
| CI-04 | Gatilhos: suíte `@regressao` a cada push/PR; suíte completa todo dia às 06:00 (agendada) e sob demanda | ✅ |
| CI-05 | Evidências: relatório Allure, vídeos e prints publicados como artefatos da execução (e Allure no GitHub Pages) | 🔄 artefatos + resumo na página da execução prontos; GitHub Pages fica para depois |
| CI-06 | Falha na esteira bloqueia o merge do PR (status obrigatório) | ⬜ configuração no GitHub, descrita em [ci-cd.md](ci-cd.md) |
| CI-07 | Execução em paralelo por arquivo `.feature` para encurtar o tempo | ⬜ |

Pré-requisito: o HealphHub (front + backend) também precisa estar num repositório acessível pela esteira.
