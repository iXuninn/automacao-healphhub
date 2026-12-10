import { PerfilElements as el } from "../elements/PerfilElements";

// Nome da aba como aparece na tela -> id usado no HTML
const ABAS = {
  Sobre: "sobre",
  Amigos: "amigos",
  Fotos: "fotos",
  Eventos: "eventos",
  "Livros/Artigos": "livros",
};

function idDaAba(nome) {
  const id = ABAS[nome];
  if (!id) throw new Error(`Aba do perfil desconhecida: "${nome}". Opções: ${Object.keys(ABAS).join(", ")}`);
  return id;
}

class PerfilPage {
  validarPerfilAberto() {
    cy.get(el.tela).should("be.visible");
    cy.get(el.nome).should("be.visible").and("not.be.empty");
    cy.get(el.conteudoAba("sobre")).should("be.visible");
  }

  abrirAba(nome) {
    cy.get(el.aba(idDaAba(nome))).click();
  }

  validarAbaAberta(nome) {
    const id = idDaAba(nome);
    cy.get(el.conteudoAba(id)).should("be.visible");
    cy.get(el.aba(id)).should("have.class", "text-white");
    // As outras abas ficam escondidas
    Object.values(ABAS)
      .filter((outra) => outra !== id)
      .forEach((outra) => cy.get(el.conteudoAba(outra)).should("not.be.visible"));
  }

  // ---------- Modal de edição ----------
  abrirEdicao() {
    cy.get(el.botaoEditarPerfil).click();
    cy.get(el.modalEdicao).should("be.visible");
    // O modal preenche os campos com os dados atuais
    cy.get(el.campoNome).should("not.have.value", "");
  }

  lerBioAtual() {
    return cy.get(el.campoBio).invoke("val");
  }

  preencherBio(texto) {
    cy.get(el.campoBio).clear();
    if (texto) cy.get(el.campoBio).type(texto, { delay: 0 });
  }

  limparNome() {
    cy.get(el.campoNome).clear();
  }

  preencherCpf(cpf) {
    cy.get(el.campoCpf).clear();
    cy.get(el.campoCpf).type(cpf, { delay: 0 });
  }

  // Campo do modal pelo nome que aparece na feature
  preencherCampo(nomeCampo, valor) {
    const campos = {
      Telefone: el.campoTelefone,
      "Data de nascimento": el.campoNascimento,
      "URL personalizada": el.campoUrlPersonalizada,
    };
    const seletor = campos[nomeCampo];
    if (!seletor) throw new Error(`Campo desconhecido: "${nomeCampo}". Opções: ${Object.keys(campos).join(", ")}`);
    cy.get(seletor).clear();
    cy.get(seletor).type(valor, { delay: 0 });
  }

  salvar() {
    cy.intercept("PUT", "**/api/web/users/me").as("salvarPerfil");
    cy.get(el.botaoSalvar).click();
    cy.wait("@salvarPerfil").its("response.statusCode").should("eq", 200);
    cy.get(el.modalEdicao).should("not.be.visible");
  }

  // Só para cenários de validação: se a tela deixar passar, o salvamento é barrado na rede
  // (nada é gravado na conta) e o cenário falha, porque o erro esperado não aparece.
  clicarSalvar() {
    cy.intercept("PUT", "**/api/web/users/me", {
      statusCode: 418,
      body: { error: "Salvamento bloqueado pela automação" },
    }).as("salvarBloqueado");
    cy.get(el.botaoSalvar).click();
  }

  fecharEdicao() {
    cy.get(el.botaoFechar).click();
    cy.get(el.modalEdicao).should("not.be.visible");
  }

  validarErro(mensagem) {
    cy.get(el.mensagemErro).should("be.visible").and("have.text", mensagem);
    cy.get(el.modalEdicao).should("be.visible");
    // A validação é da tela: nada deve ter sido enviado ao servidor
    cy.get("@salvarBloqueado.all").should("have.length", 0);
  }

  validarBio(texto) {
    cy.get(el.bio).should("have.text", texto);
  }

  // ---------- Número do conselho ----------
  digitarNumeroConselho(texto) {
    // A regra "só números" vale para registro no Brasil
    cy.get(el.campoPais).select("BR");
    cy.get(el.campoNumeroConselho).clear();
    cy.get(el.campoNumeroConselho).type(texto, { delay: 0 });
  }

  validarNumeroConselho(valor) {
    cy.get(el.campoNumeroConselho).should("have.value", valor);
  }

  // ---------- CEP ----------
  // A consulta vai para o ViaCEP (serviço externo): a resposta é simulada para o teste não
  // depender da internet nem enviar dados para fora.
  digitarCep(cep, respostaViaCep) {
    cy.intercept("GET", "https://viacep.com.br/ws/*/json/", { statusCode: 200, body: respostaViaCep }).as("buscarCep");
    cy.get(el.campoCep).clear();
    cy.get(el.campoCep).type(cep, { delay: 0 });
    cy.wait("@buscarCep");
  }

  validarCep(valor) {
    cy.get(el.campoCep).should("have.value", valor);
  }

  validarCidade(valor) {
    cy.get(el.campoCidade).should("have.value", valor);
  }

  lerCidadeAtual() {
    return cy.get(el.campoCidade).invoke("val");
  }

  // ---------- Listas do perfil (formação, experiência, cursos, idiomas, redes, competências) ----------
  adicionarNaLista(tipo, valor) {
    if (tipo === "Competência") {
      cy.get(el.campoCompetencia).type(`${valor}{enter}`, { delay: 0 });
      cy.get(el.chipsCompetencias).should("contain", valor);
      return;
    }
    const lista = configDaLista(tipo);
    cy.get(lista.botaoAdicionar).click();
    cy.get(`${lista.editor} ${el.linhaDaLista}`).last().within(() => {
      if (lista.plataforma) cy.get('[data-field="platform"]').select(lista.plataforma);
      cy.get(`[data-field="${lista.campo}"]`).type(valor, { delay: 0 });
    });
  }

  removerDaLista(tipo, valor) {
    if (tipo === "Competência") {
      cy.contains(`${el.chipsCompetencias} > span`, valor).find(el.botaoRemoverChip).click();
      cy.get(el.chipsCompetencias).should("not.contain", valor);
      return;
    }
    const lista = configDaLista(tipo);
    cy.get(`${lista.editor} ${el.linhaDaLista}`)
      .filter((_, linha) => linha.querySelector(`[data-field="${lista.campo}"]`).value === valor)
      .should("have.length", 1)
      .find(el.botaoRemoverLinha)
      .click();
  }

  validarItemNoPerfil(tipo, valor, presente) {
    const lista = tipo === "Competência" ? { perfil: "#profileSkillsList" } : configDaLista(tipo);
    if (lista.plataforma) {
      // Rede social aparece como link com o nome da plataforma
      const link = `${lista.perfil} a[href="${valor}"]`;
      if (presente) cy.get(link).should("have.length", 1).and("contain", lista.plataforma);
      else cy.get(link).should("not.exist");
      return;
    }
    cy.get(lista.perfil).should(presente ? "contain" : "not.contain", valor);
  }

  // ---------- Currículo ----------
  lerNome() {
    return cy.get(el.nome).invoke("text");
  }

  abrirCurriculo() {
    cy.get(el.botaoVerCurriculo).click();
  }

  validarCurriculo(nome) {
    cy.get(el.telaCurriculo).should("be.visible");
    cy.get(`${el.conteudoCurriculo} h2`).should("have.text", nome);
    cy.get(el.botaoImprimirCurriculo).should("be.visible");
    cy.get(el.tela).should("not.be.visible");
  }

  voltarDoCurriculo() {
    cy.get(el.botaoVoltarDoCurriculo).click();
    cy.get(el.telaCurriculo).should("not.be.visible");
  }

  // ---------- Lista de leitura (aba Livros/Artigos) ----------
  adicionarLeitura(titulo, autor) {
    cy.intercept("POST", "**/api/web/users/me/reading-list").as("adicionarLeitura");
    cy.get(el.campoTituloLeitura).clear();
    if (titulo) cy.get(el.campoTituloLeitura).type(titulo, { delay: 0 });
    if (autor) cy.get(el.campoAutorLeitura).type(autor, { delay: 0 });
    cy.get(el.botaoAdicionarLeitura).click();
    if (titulo) cy.wait("@adicionarLeitura").its("response.statusCode").should("be.oneOf", [200, 201]);
  }

  removerLeitura(titulo) {
    cy.intercept("DELETE", "**/api/web/users/me/reading-list/*").as("removerLeitura");
    cy.contains(`${el.listaLeitura} > div`, titulo).find(el.botaoRemoverLeitura).click();
    cy.wait("@removerLeitura").its("response.statusCode").should("eq", 200);
  }

  validarLeitura(titulo, presente, autor) {
    if (!presente) {
      cy.get(el.listaLeitura).should("not.contain", titulo);
      return;
    }
    cy.contains(`${el.listaLeitura} > div`, titulo).should("be.visible").and("contain", autor);
    // O formulário é limpo depois de adicionar
    cy.get(el.campoTituloLeitura).should("have.value", "");
  }

  validarLeituraNaoEnviada() {
    cy.get("@adicionarLeitura.all").should("have.length", 0);
  }

  // ---------- Aba Fotos ----------
  validarFotoNaAba(urlImagem) {
    const foto = `${el.gradeFotos} img[src="${urlImagem}"]`;
    cy.get(foto).should("have.length", 1);
    cy.get(foto).scrollIntoView();
    cy.get(foto)
      .should("be.visible")
      .and(($img) => expect($img[0].naturalWidth, "imagem carregada").to.be.greaterThan(0));
  }
}

// Tipo de item (como aparece na feature) -> botão "Adicionar", lista no modal, campo principal
// e lista onde o item aparece no perfil
const LISTAS = {
  Formação: {
    botaoAdicionar: '[data-cy="add-list-row-edit-profile-education-list-education"]',
    editor: "#editProfileEducationList",
    campo: "institution",
    perfil: "#profileEducationList",
  },
  Experiência: {
    botaoAdicionar: '[data-cy="add-list-row-edit-profile-experience-list-experience"]',
    editor: "#editProfileExperienceList",
    campo: "company",
    perfil: "#profileExperienceList",
  },
  Curso: {
    botaoAdicionar: '[data-cy="add-list-row-edit-profile-courses-list-courses"]',
    editor: "#editProfileCoursesList",
    campo: "name",
    perfil: "#profileCoursesList",
  },
  Idioma: {
    botaoAdicionar: '[data-cy="add-list-row-edit-profile-languages-list-languages"]',
    editor: "#editProfileLanguagesList",
    campo: "name",
    perfil: "#profileLanguagesList",
  },
  "Rede social": {
    botaoAdicionar: '[data-cy="add-list-row-social-links"]',
    editor: "#editProfileSocialLinksList",
    campo: "url",
    plataforma: "Site pessoal",
    perfil: "#profileSocialLinksList",
  },
};

function configDaLista(tipo) {
  const lista = LISTAS[tipo];
  if (!lista) throw new Error(`Tipo de item desconhecido: "${tipo}". Opções: ${Object.keys(LISTAS).join(", ")}, Competência`);
  return lista;
}

export default new PerfilPage();
