import { BibliotecaElements as el } from "../elements/BibliotecaElements";

// Biblioteca: seções, busca e envio de trabalhos.
// Enviar um trabalho de verdade grava o arquivo no armazenamento S3, que não existe no ambiente
// local. Por isso, nos cenários de lista e de envio, a lista e o envio são simulados (a tela, os
// filtros, a busca e o formulário são reais). A recusa de arquivo que não é PDF/DOCX é real.
const URL_LISTA = "**/api/web/library-submissions";
const SECOES = {
  Todos: "all",
  "Estudos de caso": "case-study",
  "Trabalhos acadêmicos": "school-work",
  "Meus envios": "mine",
};
const FILTROS = { all: "all", "case-study": "case_study", "school-work": "school_work", mine: "mine" };

function idDaSecao(nome) {
  const id = SECOES[nome];
  if (!id) throw new Error(`Seção desconhecida: "${nome}". Opções: ${Object.keys(SECOES).join(", ")}`);
  return id;
}

function arquivoDeExemplo() {
  return `${Cypress.config("baseUrl")}/assets/img/icon-192.png`;
}

// Trabalhos de exemplo. "meu" = enviado pela conta de teste (aparece em "Meus envios")
export function trabalhosDeExemplo(eu) {
  const base = { file_url: arquivoDeExemplo(), file_type: "pdf", institution_name: null, created_at: new Date().toISOString() };
  return [
    {
      ...base,
      id: 900001,
      user_id: 900101,
      author_name: "Dra. Ana Lima",
      title: "Caso clínico de insuficiência cardíaca",
      description: "Paciente de 68 anos com dispneia aos esforços.",
      work_type: "case_study",
      school_work_subtype: null,
      validation_status: "validated",
    },
    {
      ...base,
      id: 900002,
      user_id: 900102,
      author_name: "Carlos Souza",
      title: "TCC sobre vacinação infantil",
      description: "Cobertura vacinal em crianças de até 5 anos.",
      work_type: "school_work",
      school_work_subtype: "tcc",
      validation_status: "unvalidated",
    },
    {
      ...base,
      id: 900003,
      user_id: eu.id,
      author_name: eu.name,
      title: "Artigo sobre sono e plantão",
      description: "Qualidade do sono de quem faz plantão noturno.",
      work_type: "school_work",
      school_work_subtype: "artigo",
      validation_status: "unvalidated",
    },
  ];
}

class BibliotecaPage {
  // ---------- Lista ----------
  prepararListaReal() {
    cy.intercept("GET", URL_LISTA).as("carregarBiblioteca");
  }

  esquecerSimulacao() {
    this.simulado = false;
    this.trabalhosSimulados = [];
  }

  // A lista simulada vive aqui; um envio simulado entra nela e aparece quando a tela recarrega
  simularLista(trabalhos) {
    this.simulado = true;
    this.trabalhosSimulados = [...trabalhos];
    cy.intercept("GET", URL_LISTA, (req) => req.reply({ submissions: this.trabalhosSimulados })).as("carregarBiblioteca");
  }

  simularFalhaAoCarregar() {
    this.simulado = true;
    cy.intercept("GET", URL_LISTA, { statusCode: 500, body: { error: "Erro simulado." } }).as("carregarBiblioteca");
  }

  esperarCarregamento() {
    cy.wait("@carregarBiblioteca").its("response.statusCode").should("be.oneOf", [200, 304, 500]);
  }

  validarTela() {
    cy.get(el.tela).should("be.visible").and("contain", "Biblioteca");
    Object.entries(SECOES).forEach(([nome, id]) => cy.get(el.secao(id)).should("be.visible").and("contain", nome));
    cy.get(el.botaoEnviar).should("be.visible").and("contain", "Enviar trabalho ou estudo de caso");
    cy.get(el.tituloSecao).should("have.text", "Todos");
    // Sem nada carregando: ou há cartões, ou o aviso de biblioteca vazia
    cy.get(el.grade).should("not.contain", "Carregando...").and("not.be.empty");
  }

  abrirSecao(nome) {
    cy.get(el.secao(idDaSecao(nome))).click();
  }

  validarSecaoAtiva(nome) {
    cy.get(el.tituloSecao).should("have.text", nome);
    cy.get(el.secao(idDaSecao(nome))).should("have.class", "bg-sky-50");
  }

  validarContador(nome, quantidade) {
    cy.get(el.contadorSecao(FILTROS[idDaSecao(nome)])).should("have.text", quantidade === 0 ? "" : String(quantidade));
  }

  cartao(titulo) {
    return cy.contains(el.cartao, titulo);
  }

  validarTitulosVisiveis(titulos) {
    cy.get(el.cartao).should("have.length", titulos.length);
    titulos.forEach((titulo) => this.cartao(titulo).should("be.visible"));
  }

  validarCartao(titulo, { tipo, selo, autor }) {
    this.cartao(titulo).within(() => {
      cy.contains("span", tipo).should("be.visible");
      cy.contains("span", selo).should("be.visible");
      cy.contains(`Por ${autor}`).should("be.visible");
      cy.contains("Abrir arquivo").should("be.visible");
    });
    this.cartao(titulo).should("have.attr", "target", "_blank").and("have.attr", "href", arquivoDeExemplo());
  }

  buscar(termo) {
    cy.get(el.busca).clear();
    cy.get(el.busca).type(termo, { delay: 0 });
  }

  validarAviso(texto) {
    cy.get(el.cartao).should("not.exist");
    cy.get(el.grade).should("contain", texto);
  }

  // ---------- Envio ----------
  abrirEnvio() {
    cy.get(el.botaoEnviar).click();
    cy.get(el.modal).should("be.visible");
  }

  preencherEnvio({ titulo, descricao, tipo, subtipo, arquivo }) {
    if (titulo) cy.get(el.titulo).type(titulo, { delay: 0 });
    if (descricao) cy.get(el.descricao).type(descricao, { delay: 0 });
    if (tipo) this.escolherTipo(tipo);
    if (subtipo) cy.get(el.subtipo).select(subtipo);
    if (arquivo) cy.get(el.arquivo).selectFile(`cypress/fixtures/${arquivo}`);
  }

  escolherTipo(tipo) {
    cy.get(el.tipo(tipo === "Trabalho escolar" ? "school_work" : "case_study")).check();
  }

  validarCampoSubtipo(visivel) {
    cy.get(el.campoSubtipo).should(visivel ? "be.visible" : "not.be.visible");
  }

  // Envio simulado: confere o que a tela mandou e devolve o trabalho como o servidor devolveria
  enviarSimulado(eu) {
    cy.intercept("POST", URL_LISTA, (req) => {
      const corpo = typeof req.body === "string" ? req.body : new TextDecoder().decode(req.body);
      const campo = (nome) => (corpo.match(new RegExp(`name="${nome}"\\r\\n\\r\\n([^\\r]*)`)) || [])[1];
      const trabalho = {
        id: 900100,
        user_id: eu.id,
        author_name: eu.name,
        institution_name: null,
        title: campo("title"),
        description: campo("description"),
        work_type: campo("workType"),
        school_work_subtype: campo("schoolWorkSubtype") || null,
        file_url: arquivoDeExemplo(),
        file_type: "pdf",
        validation_status: "unvalidated",
      };
      this.trabalhosSimulados.unshift(trabalho);
      req.reply({ statusCode: 201, body: { submission: trabalho } });
    }).as("enviarTrabalho");
    cy.get(el.botaoConfirmar).click();
    return cy.wait("@enviarTrabalho").then(({ request }) => {
      const corpo = typeof request.body === "string" ? request.body : new TextDecoder().decode(request.body);
      return corpo;
    });
  }

  enviarDeVerdade() {
    cy.intercept("POST", URL_LISTA).as("enviarTrabalho");
    cy.get(el.botaoConfirmar).click();
    return cy.wait("@enviarTrabalho").its("response.statusCode");
  }

  tentarEnviarSemEnviar() {
    cy.intercept("POST", URL_LISTA, cy.spy().as("envioTrabalho"));
    cy.get(el.botaoConfirmar).click();
  }

  validarNadaEnviado() {
    cy.get("@envioTrabalho").should("not.have.been.called");
    cy.get(el.modal).should("be.visible");
  }

  validarCampoObrigatorioVazio() {
    cy.get(el.titulo).then(($campo) => expect($campo[0].validity.valueMissing, "título obrigatório").to.be.true);
  }

  validarModalFechado() {
    cy.get(el.modal).should("not.be.visible");
  }

  validarErroNoEnvio(mensagem) {
    cy.get(el.erro).should("be.visible").and("have.text", mensagem);
    cy.get(el.modal).should("be.visible");
  }
}

export default new BibliotecaPage();
