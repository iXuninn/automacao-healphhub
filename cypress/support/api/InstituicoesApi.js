// Verificação de vínculo (selo azul) e reivindicação de páginas, pela API.
//
// O código de verificação vai por e-mail; no ambiente local (sem SMTP) ele só aparece no console do
// servidor. Por isso, depois de pedir o código, o pedido recebe pelo banco LOCAL o código fixo dos
// testes (ver bancoDefinirCodigoDaVerificacao em cypress/plugins/banco.js).
// A decisão (aprovar/recusar) é do admin da plataforma: a recrutadora, admin só durante a ação.
import { pessoaFaz } from "./PessoaApi";
import { RECRUTADORA, comoAdmin, recrutadora } from "./VagasApi";

export const CODIGO_VERIFICACAO = "246810";

const SEM_LOG = { log: false };
const ORIGEM = () => ({ Origin: Cypress.config("baseUrl") });

// Troca o código do pedido aguardando código pelo código fixo. Devolve o id do pedido
export function usarCodigoDeTeste(idInstituicao) {
  return cy.task("bancoDefinirCodigoDaVerificacao", { idInstituicao }, SEM_LOG);
}

function minhaRequisicao(metodo, caminho, corpo) {
  return cy.request({ method: metodo, url: caminho, body: corpo, headers: ORIGEM(), ...SEM_LOG }).its("body", SEM_LOG);
}

// tipo: "verification" (equipe pedindo o selo) ou "claim" (alguém de fora pedindo a página)
export function pedirPorEmailInstitucional(idInstituicao, email, tipo) {
  const base = `/api/web/institutions/${idInstituicao}/verification`;
  return minhaRequisicao("POST", `${base}/email`, { kind: tipo, method: "domain_email", email }).then(({ requestId }) => {
    usarCodigoDeTeste(idInstituicao);
    return minhaRequisicao("POST", `${base}/confirm`, { requestId, code: CODIGO_VERIFICACAO });
  });
}

export function recrutadoraReivindicaPorEmail(idInstituicao, email) {
  const base = `/api/web/institutions/${idInstituicao}/verification`;
  return pessoaFaz(RECRUTADORA, "POST", `${base}/email`, { kind: "claim", method: "domain_email", email }).then(
    ({ requestId }) => {
      usarCodigoDeTeste(idInstituicao);
      return pessoaFaz(RECRUTADORA, "POST", `${base}/confirm`, { requestId, code: CODIGO_VERIFICACAO });
    }
  );
}

// O admin da plataforma decide o pedido em análise da instituição (fila de revisão do site)
function decidirPedido(idInstituicao, decisao, motivo) {
  return comoAdmin(() =>
    pessoaFaz(RECRUTADORA, "GET", "/api/web/institutions/verification-queue").then(({ requests }) => {
      const pedido = requests.find((item) => item.institution_id === idInstituicao);
      if (!pedido) throw new Error(`Nenhum pedido em análise da instituição ${idInstituicao}.`);
      pessoaFaz(RECRUTADORA, "PUT", `/api/web/institutions/verification-requests/${pedido.id}/${decisao}`, motivo ? { reason: motivo } : undefined);
    })
  );
}

// ---------- Ensino: campus e cursos ----------
// A recrutadora usa o mesmo corpo da API para montar a página de ensino dela
export function criarCampus(idInstituicao, nome) {
  return minhaRequisicao("POST", `/api/web/institutions/${idInstituicao}/campuses`, { name: nome });
}

function corpoCurso({ nome, descricao = "", carga = "", duracao = "", modalidade = "" }) {
  return { name: nome, description: descricao, workload: carga, duration: duracao, modality: modalidade, type: "curso" };
}

export function criarCurso(idInstituicao, dados) {
  return minhaRequisicao("POST", `/api/web/institutions/${idInstituicao}/courses`, corpoCurso(dados));
}

export function recrutadoraCriaCurso(idInstituicao, dados) {
  return pessoaFaz(RECRUTADORA, "POST", `/api/web/institutions/${idInstituicao}/courses`, corpoCurso(dados));
}

export function meusCampus(idInstituicao) {
  return minhaRequisicao("GET", `/api/web/institutions/${idInstituicao}/campuses`).its("campuses", SEM_LOG);
}

export function minhasSalas(idInstituicao) {
  return minhaRequisicao("GET", `/api/web/institutions/${idInstituicao}/rooms`).its("rooms", SEM_LOG);
}

// ---------- Ensalamento: grade de aulas fixas e agendamentos do mês ----------
// quem: EU (conta de teste, sessão do navegador) ou RECRUTADORA (outra pessoa)
export const EU = "eu";

function fazer(quem, metodo, caminho, corpo) {
  return quem === EU ? minhaRequisicao(metodo, caminho, corpo) : pessoaFaz(RECRUTADORA, metodo, caminho, corpo);
}

export function criarCampusComo(quem, idInstituicao, nome) {
  return fazer(quem, "POST", `/api/web/institutions/${idInstituicao}/campuses`, { name: nome }).its("campus", SEM_LOG);
}

export function criarSalaComo(quem, idInstituicao, { nome, idCampus = null, capacidade = null }) {
  return fazer(quem, "POST", `/api/web/institutions/${idInstituicao}/rooms`, {
    name: nome,
    campusId: idCampus,
    capacity: capacidade,
  }).its("room", SEM_LOG);
}

export function criarHorarioComo(quem, idInstituicao, rotulo) {
  return fazer(quem, "POST", `/api/web/institutions/${idInstituicao}/schedule/slots`, { timeLabel: rotulo }).its(
    "slot",
    SEM_LOG
  );
}

export function preencherAulaComo(quem, idInstituicao, { idHorario, dia, conteudo, idSala, cor = null }) {
  return fazer(quem, "PUT", `/api/web/institutions/${idInstituicao}/schedule/cells`, {
    slotId: idHorario,
    dayOfWeek: dia,
    content: conteudo,
    roomId: idSala,
    color: cor,
  });
}

// mes: "AAAA-MM"
export function criarAgendamentoComo(quem, idInstituicao, { mes, dia, horario, titulo, descricao = "", idSala = null }) {
  return fazer(quem, "POST", `/api/web/institutions/${idInstituicao}/schedule/bookings`, {
    month: mes,
    dayOfWeek: dia,
    timeLabel: horario,
    title: titulo,
    description: descricao,
    roomId: idSala,
  }).its("booking", SEM_LOG);
}

export function minhaGrade(idInstituicao) {
  return minhaRequisicao("GET", `/api/web/institutions/${idInstituicao}/schedule`);
}

export function meusAgendamentos(idInstituicao, mes) {
  return minhaRequisicao("GET", `/api/web/institutions/${idInstituicao}/schedule/bookings?month=${mes}`).its(
    "bookings",
    SEM_LOG
  );
}

// ---------- Listas, corpo clínico e organograma ----------
// tipo: especialidade, convenio, servico, produto, exame ou rede_credenciada
export function criarItemDeListaComo(quem, idInstituicao, tipo, nome) {
  return fazer(quem, "POST", `/api/web/institutions/${idInstituicao}/list-items`, { listType: tipo, name: nome }).its(
    "item",
    SEM_LOG
  );
}

export function criarProfissionalComo(quem, idInstituicao, { nome, especialidade }) {
  return fazer(quem, "POST", `/api/web/institutions/${idInstituicao}/clinical-staff`, {
    name: nome,
    specialty: especialidade,
  }).its("staffMember", SEM_LOG);
}

export function criarCargoComo(quem, idInstituicao, { cargo, pessoa = null, idSuperior = null }) {
  return fazer(quem, "POST", `/api/web/institutions/${idInstituicao}/org-chart`, {
    roleTitle: cargo,
    personName: pessoa,
    parentNodeId: idSuperior,
  }).its("node", SEM_LOG);
}

export function meuOrganograma(idInstituicao) {
  return minhaRequisicao("GET", `/api/web/institutions/${idInstituicao}/org-chart`).its("nodes", SEM_LOG);
}

// ---------- Atlética e votações ----------
export function criarAtleticaComo(quem, idInstituicao, nome) {
  return fazer(quem, "POST", `/api/web/institutions/${idInstituicao}/athletics`, { name: nome }).its("athletic", SEM_LOG);
}

function caminhoVotacoes(idInstituicao, idAtletica) {
  return `/api/web/institutions/${idInstituicao}/athletics/${idAtletica}/elections`;
}

export function criarVotacaoComo(quem, idInstituicao, idAtletica, titulo) {
  return fazer(quem, "POST", caminhoVotacoes(idInstituicao, idAtletica), { title: titulo }).its("election", SEM_LOG);
}

export function mudarStatusDaVotacaoComo(quem, idInstituicao, idAtletica, idVotacao, status) {
  return fazer(quem, "PUT", `${caminhoVotacoes(idInstituicao, idAtletica)}/${idVotacao}`, { status });
}

// candidatos: [{ name, role }]
export function criarChapaComo(quem, idInstituicao, idAtletica, idVotacao, { nome, numero = null, candidatos = [] }) {
  return fazer(quem, "POST", `${caminhoVotacoes(idInstituicao, idAtletica)}/${idVotacao}/chapas`, {
    name: nome,
    number: numero,
    candidates: candidatos,
  }).its("chapa", SEM_LOG);
}

export function minhasVotacoes(idInstituicao, idAtletica) {
  return minhaRequisicao("GET", caminhoVotacoes(idInstituicao, idAtletica)).its("elections", SEM_LOG);
}

// Só quem tem a instituição nas atribuições do perfil vota: a recrutadora (conta descartável) ganha
// essa atribuição. A conta de teste nunca recebe atribuição (o perfil real não é mexido).
export function recrutadoraSeVinculaA(instituicao) {
  return recrutadora().then((pessoa) =>
    pessoaFaz(RECRUTADORA, "PUT", "/api/web/users/me", {
      name: pessoa.nome,
      email: pessoa.email,
      affiliations: [{ institutionName: instituicao.name, institutionId: instituicao.id, type: "estudo", roleOrCourse: "Medicina" }],
    })
  );
}

export function recrutadoraVota(idInstituicao, idAtletica, idVotacao, idChapa) {
  return pessoaFaz(RECRUTADORA, "POST", `${caminhoVotacoes(idInstituicao, idAtletica)}/${idVotacao}/vote`, { chapaId: idChapa });
}

export function adminAprovaPedido(idInstituicao) {
  return decidirPedido(idInstituicao, "approve");
}

export function adminRecusaPedido(idInstituicao, motivo) {
  return decidirPedido(idInstituicao, "reject", motivo);
}

// ---------- Matrículas (instituição de ensino) ----------
export function cadastrarMatriculas(idInstituicao, numeros) {
  return minhaRequisicao("POST", `/api/web/institutions/${idInstituicao}/registration-numbers`, { numbers: numeros }).its(
    "numbers",
    SEM_LOG
  );
}

export function minhasMatriculas(idInstituicao) {
  return minhaRequisicao("GET", `/api/web/institutions/${idInstituicao}/registration-numbers`).its("numbers", SEM_LOG);
}

// A outra pessoa informa no próprio perfil a matrícula que tem na instituição
export function recrutadoraInformaMatricula(instituicao, matricula, curso) {
  return recrutadora().then((pessoa) =>
    pessoaFaz(RECRUTADORA, "PUT", "/api/web/users/me", {
      name: pessoa.nome,
      email: pessoa.email,
      affiliations: [
        { institutionName: instituicao.name, institutionId: instituicao.id, type: "estudo", roleOrCourse: curso, registrationNumber: matricula },
      ],
    })
  );
}

// ---------- Avaliações ----------
export function avaliarComo(quem, idInstituicao, nota, comentario) {
  return fazer(quem, "POST", `/api/web/reviews/institution/${idInstituicao}`, { rating: nota, comment: comentario });
}

export function avaliacoesDaInstituicao(idInstituicao) {
  return minhaRequisicao("GET", `/api/web/reviews/institution/${idInstituicao}`);
}

// Excluir a instituição não apaga as avaliações dela (bug B-13): a conta de teste apaga as próprias.
// As da outra pessoa somem quando a conta dela é apagada (junto com as denúncias feitas a elas).
export function apagarMinhasAvaliacoes(idInstituicao) {
  return avaliacoesDaInstituicao(idInstituicao).then(({ reviews }) =>
    reviews.forEach(({ id }) =>
      cy.request({ method: "DELETE", url: `/api/web/reviews/${id}`, headers: ORIGEM(), failOnStatusCode: false, ...SEM_LOG })
    )
  );
}

// ---------- Publicações da atlética ----------
// Excluir a atlética ou a instituição não apaga as publicações da atlética (bug B-14): a conta apaga as suas
export function apagarMinhaPublicacao(idPublicacao) {
  return cy.request({ method: "DELETE", url: `/api/web/feed/${idPublicacao}`, headers: ORIGEM(), failOnStatusCode: false, ...SEM_LOG });
}

export function adicionarGestorDaAtleticaComo(quem, idInstituicao, idAtletica, idPessoa) {
  return fazer(quem, "POST", `/api/web/institutions/${idInstituicao}/athletics/${idAtletica}/managers`, { userId: idPessoa });
}