// Massa de Vagas: instituições "[Automação]", vagas e candidaturas, criadas pela API.
//
// Só instituição VERIFICADA publica vaga, e a verificação real depende de análise humana. Por isso
// a "recrutadora" (conta descartável, ver cypress/plugins/pessoas.js) recebe, só durante a
// verificação e a limpeza, a permissão de admin da plataforma pelo banco local
// (ver cypress/plugins/banco.js) e usa as rotas de admin do próprio site.
import { criarPessoa, excluirPessoa, pessoaFaz } from "./PessoaApi";

export const RECRUTADORA = "recrutadora";
export const PREFIXO_INSTITUICAO = "[Automação]";

const SEM_LOG = { log: false };
const ORIGEM = () => ({ Origin: Cypress.config("baseUrl") });

// Valores que a API espera para o status da candidatura
export const STATUS_CANDIDATURA = {
  Pendente: "pendente",
  "Em análise": "em análise",
  Aprovado: "aprovado",
  Rejeitado: "rejeitado",
};

const CORPO_INSTITUICAO = {
  sector: "Hospital",
  description: "Instituição criada pelos testes automatizados.",
  isRepresentativeDeclared: true,
};

// Vagas do cenário (zeradas no Before de @vagas). A recrutadora é a mesma em toda a feature: criar
// uma conta por cenário estourava o limite de cadastros/logins do site (100 a cada 15 min).
const estado = { recrutadora: null, vagas: {} };

export function esquecerVagas() {
  estado.vagas = {};
}

export function vaga(titulo) {
  const encontrada = estado.vagas[titulo];
  if (!encontrada) throw new Error(`A vaga "${titulo}" não foi criada neste cenário.`);
  return encontrada;
}

export function vagasDoCenario() {
  return Object.values(estado.vagas);
}

// Guarda a vaga criada no cenário (pelo título) com o nome da instituição, para achar o cartão
export function registrarVaga(job, nomeInstituicao) {
  estado.vagas[job.title] = { titulo: job.title, id: job.id, instituicao: job.institution_id, nomeInstituicao };
  return job;
}

export function renomearVaga(tituloAntigo, tituloNovo) {
  estado.vagas[tituloNovo] = { ...vaga(tituloAntigo), titulo: tituloNovo };
  delete estado.vagas[tituloAntigo];
}

export function recrutadora() {
  if (estado.recrutadora) return cy.wrap(estado.recrutadora, SEM_LOG);
  return criarPessoa(RECRUTADORA).then((pessoa) => {
    estado.recrutadora = pessoa;
    return pessoa;
  });
}

function definirAdmin(id, admin) {
  return cy.task("bancoDefinirAdminDaPessoa", { id, admin }, SEM_LOG);
}

// A recrutadora vira admin da plataforma só enquanto faz `acao`
export function comoAdmin(acao) {
  return recrutadora().then((pessoa) => {
    definirAdmin(pessoa.id, true);
    acao();
    definirAdmin(pessoa.id, false);
  });
}

function verificar(idInstituicao) {
  return comoAdmin(() =>
    pessoaFaz(RECRUTADORA, "PUT", `/api/web/institutions/${idInstituicao}/verify`, { status: "verified" })
  );
}

// ---------- Instituição e vagas da recrutadora ----------
// Instituição de outra pessoa (a recrutadora). setor = tipo de instituição aceito pelo site
export function recrutadoraCriaInstituicao(nome, { setor = "Hospital", verificada = false, url } = {}) {
  return recrutadora().then(() =>
    pessoaFaz(RECRUTADORA, "POST", "/api/web/institutions", { ...CORPO_INSTITUICAO, sector: setor, name: nome, slug: url }).then(
      ({ institution }) => {
        if (verificada) verificar(institution.id);
        return cy.wrap(institution, SEM_LOG);
      }
    )
  );
}

export function recrutadoraCriaHospitalVerificado(nome) {
  return recrutadoraCriaInstituicao(nome, { verificada: true });
}

export function recrutadoraPublicaVaga(instituicao, dados) {
  return pessoaFaz(RECRUTADORA, "POST", `/api/web/institutions/${instituicao.id}/jobs`, dados).then(({ job }) =>
    registrarVaga(job, instituicao.name)
  );
}

export function recrutadoraMudaVaga(titulo, dados) {
  const { id, instituicao } = vaga(titulo);
  return pessoaFaz(RECRUTADORA, "PUT", `/api/web/institutions/${instituicao}/jobs/${id}`, dados);
}

function candidaturasDaVaga(chave, titulo) {
  const { id, instituicao } = vaga(titulo);
  return pessoaFaz(chave, "GET", `/api/web/institutions/${instituicao}/jobs/${id}/applications`).then(
    ({ applications }) => applications
  );
}

export function recrutadoraVeCandidaturas(titulo) {
  return candidaturasDaVaga(RECRUTADORA, titulo);
}

export function recrutadoraMudaStatusDaCandidatura(titulo, idCandidato, status) {
  const { id, instituicao } = vaga(titulo);
  return recrutadoraVeCandidaturas(titulo).then((candidaturas) => {
    const candidatura = candidaturas.find((item) => item.applicant_user_id === idCandidato);
    pessoaFaz(RECRUTADORA, "PUT", `/api/web/institutions/${instituicao}/jobs/${id}/applications/${candidatura.id}`, {
      status,
    });
  });
}

export function recrutadoraSeCandidata(titulo, mensagem) {
  const { id, instituicao } = vaga(titulo);
  return pessoaFaz(RECRUTADORA, "POST", `/api/web/institutions/${instituicao}/jobs/${id}/apply`, { message: mensagem });
}

export function candidaturasDaRecrutadora() {
  return pessoaFaz(RECRUTADORA, "GET", "/api/web/jobs/applications/mine").then(({ applications }) => applications);
}

// ---------- Conta de teste (sessão do navegador) ----------
export function criarMinhaInstituicao(nome, { setor = "Hospital" } = {}) {
  return cy
    .request({
      method: "POST",
      url: "/api/web/institutions",
      body: { ...CORPO_INSTITUICAO, sector: setor, name: nome },
      headers: ORIGEM(),
      ...SEM_LOG,
    })
    .its("body.institution", SEM_LOG);
}

export function criarMinhaInstituicaoVerificada(nome, { setor = "Hospital" } = {}) {
  return criarMinhaInstituicao(nome, { setor }).then((institution) => {
    verificar(institution.id);
    return cy.wrap(institution, SEM_LOG);
  });
}

export function publicarMinhaVaga(instituicao, dados) {
  return cy
    .request({ method: "POST", url: `/api/web/institutions/${instituicao.id}/jobs`, body: dados, headers: ORIGEM(), ...SEM_LOG })
    .then(({ body }) => registrarVaga(body.job, instituicao.name));
}

export function meCandidatar(titulo, mensagem) {
  const { id, instituicao } = vaga(titulo);
  return cy.request({
    method: "POST",
    url: `/api/web/institutions/${instituicao}/jobs/${id}/apply`,
    body: { message: mensagem },
    headers: ORIGEM(),
    ...SEM_LOG,
  });
}

// ---------- Equipe de uma página ----------
// Papéis da equipe (texto da tela -> valor da API)
export const PAPEL = { Proprietário: "owner", Administrador: "admin", Editor: "editor", Recrutador: "recruiter", Analista: "analyst" };

function valorDoPapel(nome) {
  const valor = PAPEL[nome];
  if (!valor) throw new Error(`Papel da equipe desconhecido: "${nome}"`);
  return valor;
}

// Liga/desliga a verificação em duas etapas da recrutadora (só a marcação, pelo banco local)
export function recrutadoraCom2FA(ativo) {
  return recrutadora().then((pessoa) => cy.task("bancoDefinir2FADaPessoa", { id: pessoa.id, ativo }, SEM_LOG));
}

function recrutadoraAceitaConvite(idInstituicao) {
  return pessoaFaz(RECRUTADORA, "GET", "/api/web/institutions/invites/mine").then(({ invites }) => {
    const convite = invites.find((item) => item.institution_id === idInstituicao);
    if (!convite) throw new Error(`A recrutadora não tem convite da instituição ${idInstituicao}.`);
    return pessoaFaz(RECRUTADORA, "POST", `/api/web/institutions/invites/${convite.id}/accept`);
  });
}

// Eu (conta de teste) convido a recrutadora para a equipe da minha página
export function convidarRecrutadora(instituicao, papel) {
  return recrutadora().then((pessoa) =>
    cy.request({
      method: "POST",
      url: `/api/web/institutions/${instituicao.id}/admins`,
      body: { userId: pessoa.id, role: valorDoPapel(papel) },
      headers: ORIGEM(),
      ...SEM_LOG,
    })
  );
}

// A recrutadora entra na equipe da minha página (convite + aceite). Administrador exige 2FA
export function recrutadoraEntraNaMinhaEquipe(instituicao, papel) {
  if (PAPEL[papel] === "admin") recrutadoraCom2FA(true);
  convidarRecrutadora(instituicao, papel);
  return recrutadoraAceitaConvite(instituicao.id);
}

// A recrutadora me convida para a equipe da página dela e eu aceito
export function entrarNaEquipeDaRecrutadora(instituicao, papel, idDaConta) {
  pessoaFaz(RECRUTADORA, "POST", `/api/web/institutions/${instituicao.id}/admins`, { userId: idDaConta, role: valorDoPapel(papel) });
  return cy
    .request({ url: "/api/web/institutions/invites/mine", ...SEM_LOG })
    .its("body.invites", SEM_LOG)
    .then((convites) => {
      const convite = convites.find((item) => item.institution_id === instituicao.id);
      cy.request({ method: "POST", url: `/api/web/institutions/invites/${convite.id}/accept`, headers: ORIGEM(), ...SEM_LOG });
    });
}

// Equipe da página vista pela conta de teste: { members, invites, myRole }
export function equipeDaInstituicao(idInstituicao) {
  return cy.request({ url: `/api/web/institutions/${idInstituicao}/team`, ...SEM_LOG }).its("body", SEM_LOG);
}

// ---------- Limpeza ----------
// Apaga (pelo site, como admin) TODAS as instituições "[Automação]" (minhas, da recrutadora e sobras
// de execuções anteriores); vão junto as vagas e as candidaturas. Só usa a recrutadora, sem a sessão
// do navegador: por isso roda também antes do login e no fim da feature (se um cenário falha, o
// After dele não roda). Depois apaga as notificações que ficaram órfãs na conta de teste (bug B-08).
export function limparVagas() {
  recrutadora().then(() =>
    pessoaFaz(RECRUTADORA, "GET", "/api/web/institutions").then(({ institutions }) => {
      const ids = institutions.filter((inst) => inst.name.startsWith(PREFIXO_INSTITUICAO)).map((inst) => inst.id);
      if (ids.length > 0) {
        comoAdmin(() => ids.forEach((id) => pessoaFaz(RECRUTADORA, "DELETE", `/api/web/institutions/${id}`)));
        cy.task("bancoApagarNotificacoesOrfas", null, SEM_LOG);
      }
      cy.then(() => esquecerVagas());
    })
  );
}

// Fim da feature: limpa as sobras e a recrutadora apaga a própria conta
export function excluirRecrutadora() {
  if (!estado.recrutadora) return;
  limparVagas();
  excluirPessoa(RECRUTADORA);
  cy.then(() => {
    estado.recrutadora = null;
  });
}
