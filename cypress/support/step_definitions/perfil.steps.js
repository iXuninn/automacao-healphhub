import { Before, After, Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import AppPage from "../pages/AppPage";
import PerfilPage from "../pages/PerfilPage";
import { dataNascimento } from "../utils/dados";
import { criarPublicacaoComImagem, excluirPublicacao } from "../api/FeedApi";

const MARCA = "[Automação]";
const ORIGEM = () => ({ Origin: Cypress.config("baseUrl") });

// Publicações criadas pelos cenários de perfil: apagadas no final
let publicacoesDoCenario = [];

// Só letras: o campo de competência não aceita números
function letras(quantidade) {
  return Array.from({ length: quantidade }, () => String.fromCharCode(97 + Math.floor(Math.random() * 26))).join("");
}

Before({ tags: "@perfil" }, () => {
  publicacoesDoCenario = [];
});

// Limpeza mesmo se o cenário falhar no meio: publicações criadas e livros/artigos da automação
After({ tags: "@perfil" }, () => {
  publicacoesDoCenario.forEach((id) => excluirPublicacao(id));
  cy.request({ url: "/api/web/users/me", log: false }).then(({ body }) => {
    (body.user?.readingList || [])
      .filter((item) => item.title.startsWith(MARCA))
      .forEach((item) => {
        cy.request({
          method: "DELETE",
          url: `/api/web/users/me/reading-list/${item.id}`,
          headers: ORIGEM(),
          failOnStatusCode: false,
          log: false,
        });
      });
  });
});

// Telefone, URL personalizada... (nada é salvo: os cenários só testam as validações)
When("preencho o campo {string} do perfil com {string}", (campo, valor) => {
  PerfilPage.preencherCampo(campo, valor);
});

// "no futuro" / "menor de idade" viram datas calculadas a partir de hoje
When("informo a data de nascimento {string} no perfil", (descricao) => {
  PerfilPage.preencherCampo("Data de nascimento", dataNascimento(descricao));
});

When("abro meu perfil", () => {
  // O site só seleciona a aba "Sobre" depois de carregar os ingressos, e logo em seguida busca
  // os amigos. Esperar essa busca evita clicar numa aba que o site vai trocar de volta.
  cy.intercept("GET", "**/api/web/friends").as("amigosDoPerfil");
  AppPage.abrirMenuUsuario();
  AppPage.clicarNoMenuUsuario("Perfil");
  cy.wait("@amigosDoPerfil");
});

Then("devo ver a página do meu perfil", () => {
  PerfilPage.validarPerfilAberto();
});

// ---------- Abas ----------
When("abro a aba {string} do perfil", (aba) => {
  PerfilPage.abrirAba(aba);
});

Then("devo ver o conteúdo da aba {string} do perfil", (aba) => {
  PerfilPage.validarAbaAberta(aba);
});

// ---------- Edição ----------
When("abro a edição do perfil", () => {
  PerfilPage.abrirEdicao();
});

When("altero a minha bio", () => {
  PerfilPage.lerBioAtual().as("bioOriginal");
  const novaBio = `[Automação] Bio atualizada em ${new Date().toLocaleString("pt-BR")}`;
  cy.wrap(novaBio, { log: false }).as("novaBio");
  PerfilPage.preencherBio(novaBio);
});

When("salvo o perfil", () => {
  PerfilPage.salvar();
});

Then("a nova bio deve aparecer no perfil", () => {
  cy.get("@novaBio").then((bio) => PerfilPage.validarBio(bio));
});

// Devolve a bio que a conta tinha antes do teste
When("restauro a bio original", () => {
  cy.get("@bioOriginal").then((bio) => {
    PerfilPage.abrirEdicao();
    PerfilPage.preencherBio(bio);
    PerfilPage.salvar();
  });
});

Then("a bio original deve aparecer no perfil", () => {
  cy.get("@bioOriginal").then((bioOriginal) => {
    if (bioOriginal) {
      PerfilPage.validarBio(bioOriginal);
    } else {
      cy.get("@novaBio").then((novaBio) => cy.get("#view-perfil").should("not.contain", novaBio));
    }
  });
});

// ---------- Validações ----------
When("apago o nome", () => {
  PerfilPage.limparNome();
});

When("informo o CPF {string}", (cpf) => {
  PerfilPage.preencherCpf(cpf);
});

When("tento salvar o perfil", () => {
  PerfilPage.clicarSalvar();
});

Then("devo ver o erro {string} na edição do perfil", (mensagem) => {
  PerfilPage.validarErro(mensagem);
});

When("fecho a edição do perfil sem salvar", () => {
  PerfilPage.fecharEdicao();
});

// ---------- Número do conselho ----------
When("digito {string} no número do conselho", (texto) => {
  PerfilPage.digitarNumeroConselho(texto);
});

Then("o número do conselho deve ficar {string}", (valor) => {
  PerfilPage.validarNumeroConselho(valor);
});

// ---------- CEP ----------
When("digito o CEP {string} de {string}", (cep, cidade) => {
  const [localidade, uf] = cidade.split(" - ");
  PerfilPage.digitarCep(cep, { cep, localidade, uf });
});

When("digito o CEP inexistente {string}", (cep) => {
  PerfilPage.lerCidadeAtual().as("cidadeAntes");
  PerfilPage.digitarCep(cep, { erro: true });
});

Then("o CEP deve ficar {string}", (valor) => {
  PerfilPage.validarCep(valor);
});

Then("a cidade deve ser preenchida com {string}", (cidade) => {
  PerfilPage.validarCidade(cidade);
});

Then("a cidade não deve mudar", () => {
  cy.get("@cidadeAntes").then((cidade) => PerfilPage.validarCidade(cidade));
});

// ---------- Listas do perfil ----------
When("adiciono {string} ao perfil", (tipo) => {
  const marcador = `Teste Automacao ${letras(8)}`;
  const valor = tipo === "Rede social" ? `https://exemplo.com/${marcador.replace(/ /g, "-")}` : marcador;
  cy.wrap(valor, { log: false }).as("itemDoPerfil");
  PerfilPage.adicionarNaLista(tipo, valor);
});

When("removo {string} do perfil", (tipo) => {
  cy.get("@itemDoPerfil").then((valor) => PerfilPage.removerDaLista(tipo, valor));
});

Then("o item {string} deve aparecer no perfil", (tipo) => {
  cy.get("@itemDoPerfil").then((valor) => PerfilPage.validarItemNoPerfil(tipo, valor, true));
});

Then("o item {string} não deve aparecer no perfil", (tipo) => {
  cy.get("@itemDoPerfil").then((valor) => PerfilPage.validarItemNoPerfil(tipo, valor, false));
});

// ---------- Currículo ----------
When("abro meu currículo", () => {
  PerfilPage.lerNome().as("meuNome");
  PerfilPage.abrirCurriculo();
});

Then("devo ver meu currículo com meu nome", () => {
  cy.get("@meuNome").then((nome) => PerfilPage.validarCurriculo(nome));
});

When("volto do currículo para o perfil", () => {
  PerfilPage.voltarDoCurriculo();
});

// ---------- Lista de leitura ----------
When("adiciono um livro à minha lista de leitura", () => {
  const titulo = `${MARCA} Livro de teste ${letras(6)}`;
  cy.wrap(titulo, { log: false }).as("tituloLeitura");
  PerfilPage.adicionarLeitura(titulo, "Autor da Automação");
});

When("tento adicionar um livro sem título", () => {
  PerfilPage.adicionarLeitura("", "Autor da Automação");
});

When("removo esse livro da lista de leitura", () => {
  cy.get("@tituloLeitura").then((titulo) => PerfilPage.removerLeitura(titulo));
});

Then("o livro deve aparecer na lista de leitura", () => {
  cy.get("@tituloLeitura").then((titulo) => PerfilPage.validarLeitura(titulo, true, "Autor da Automação"));
});

Then("o livro não deve aparecer na lista de leitura", () => {
  cy.get("@tituloLeitura").then((titulo) => PerfilPage.validarLeitura(titulo, false));
});

Then("nenhum livro deve ser enviado", () => {
  PerfilPage.validarLeituraNaoEnviada();
});

// ---------- Aba Fotos ----------
// A imagem já existe no site (o upload real precisa de armazenamento que o ambiente local não tem).
// O parâmetro na URL deixa a imagem única para achar na grade.
Given("que publiquei uma foto", () => {
  const url = `/assets/img/icon-192.png?automacao=${Date.now()}`;
  cy.wrap(url, { log: false }).as("urlFoto");
  criarPublicacaoComImagem(`${MARCA} Publicação com foto`, url).then((id) => publicacoesDoCenario.push(id));
});

Then("devo ver a foto publicada na aba Fotos", () => {
  cy.get("@urlFoto").then((url) => PerfilPage.validarFotoNaAba(url));
});
