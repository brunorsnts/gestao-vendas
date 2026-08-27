import { api } from './api.js';
import { avisar, blocoVazio, formatarMoeda, mostrarResultado } from './formatadores.js';
import { carregarCatalogo } from './catalogo.js';
import { carregarDashboard } from './dashboard.js';

const CATEGORIAS = ['Alimentos', 'Bebidas', 'Limpeza', 'Higiene', 'Outros'];

export function iniciarAdmin() {
  const seletor = document.getElementById('produto-categoria');
  for (const categoria of CATEGORIAS) {
    const opcao = document.createElement('option');
    opcao.value = categoria;
    opcao.textContent = categoria;
    seletor.appendChild(opcao);
  }

  document.getElementById('produto-tipo').addEventListener('change', ajustarCampos);
  document.getElementById('form-produto').addEventListener('submit', salvarProduto);
  document.getElementById('btn-cancelar-edicao').addEventListener('click', limparFormulario);

  ajustarCampos();
}

// Cada tipo de produto usa campos diferentes.
function ajustarCampos() {
  const tipo = document.getElementById('produto-tipo').value;
  document.getElementById('campos-fisicos').hidden = tipo === 'digital';
  document.getElementById('campos-digitais').hidden = tipo !== 'digital';
  document.getElementById('campo-validade').hidden = tipo !== 'perecivel';
}

export async function carregarProdutosAdmin() {
  const container = document.getElementById('lista-admin');

  let produtos;
  try {
    produtos = await api.listarProdutos();
  } catch (erro) {
    container.replaceChildren(blocoVazio(erro.message));
    return;
  }

  if (produtos.length === 0) {
    container.replaceChildren(blocoVazio('Nenhum produto cadastrado.'));
    return;
  }

  container.replaceChildren(...produtos.map(montarLinha));
}

function montarLinha(produto) {
  const linha = document.createElement('div');
  linha.className = 'linha';

  const info = document.createElement('div');
  info.className = 'linha__info';

  const titulo = document.createElement('div');
  titulo.className = 'linha__titulo';
  titulo.textContent = `#${produto.id} ${produto.nome}`;

  const sub = document.createElement('div');
  sub.className = 'linha__sub';
  sub.textContent = `${produto.tipo} | ${produto.categoria} | ${formatarMoeda(produto.precoFinal)}`;

  info.append(titulo, sub);

  const editar = document.createElement('button');
  editar.type = 'button';
  editar.className = 'botao botao--pequeno botao--secundario';
  editar.textContent = 'Editar';
  editar.addEventListener('click', () => preencherFormulario(produto));

  const excluir = document.createElement('button');
  excluir.type = 'button';
  excluir.className = 'botao botao--pequeno botao--perigo';
  excluir.textContent = 'Excluir';
  excluir.addEventListener('click', () => removerProduto(produto));

  const acoes = document.createElement('div');
  acoes.className = 'linha__acoes';
  acoes.append(editar, excluir);

  linha.append(info, acoes);
  return linha;
}

function preencherFormulario(produto) {
  document.getElementById('produto-id').value = produto.id;
  document.getElementById('produto-tipo').value = produto.tipo;
  document.getElementById('produto-nome').value = produto.nome;
  document.getElementById('produto-preco').value = produto.preco;
  document.getElementById('produto-desconto').value = produto.desconto;
  document.getElementById('produto-categoria').value = produto.tipo === 'digital' ? 'Outros' : produto.categoria;
  document.getElementById('produto-estoque').value = produto.estoque ?? 0;
  document.getElementById('produto-validade').value = produto.validade ?? '';
  document.getElementById('produto-url').value = produto.urlDownload ?? '';
  document.getElementById('produto-taxa').value = produto.taxaPlataforma ?? 8;

  document.getElementById('titulo-form-produto').textContent = `Editando #${produto.id}`;
  document.getElementById('btn-cancelar-edicao').hidden = false;
  ajustarCampos();
}

function limparFormulario() {
  document.getElementById('form-produto').reset();
  document.getElementById('produto-id').value = '';
  document.getElementById('titulo-form-produto').textContent = 'Novo produto';
  document.getElementById('btn-cancelar-edicao').hidden = true;
  document.getElementById('resultado-produto').hidden = true;
  ajustarCampos();
}

function lerFormulario() {
  const tipo = document.getElementById('produto-tipo').value;
  const dados = {
    tipo,
    nome: document.getElementById('produto-nome').value,
    preco: document.getElementById('produto-preco').value,
    desconto: document.getElementById('produto-desconto').value
  };

  if (tipo === 'digital') {
    dados.urlDownload = document.getElementById('produto-url').value;
    dados.taxaPlataforma = document.getElementById('produto-taxa').value;
  } else {
    dados.categoria = document.getElementById('produto-categoria').value;
    dados.estoque = document.getElementById('produto-estoque').value;
    if (tipo === 'perecivel') dados.validade = document.getElementById('produto-validade').value;
  }

  return dados;
}

async function salvarProduto(evento) {
  evento.preventDefault();

  const saida = document.getElementById('resultado-produto');
  const id = document.getElementById('produto-id').value;

  try {
    const produto = id
      ? await api.atualizarProduto(id, lerFormulario())
      : await api.criarProduto(lerFormulario());

    if (!id) limparFormulario();
    mostrarResultado(saida, `Produto #${produto.id} salvo.`, 'ok', [produto.descricao]);
    avisar('Produto salvo.');

    await Promise.all([carregarProdutosAdmin(), carregarCatalogo(), carregarDashboard()]);
  } catch (erro) {
    mostrarResultado(saida, erro.message, 'erro');
  }
}

async function removerProduto(produto) {
  if (!window.confirm(`Excluir o produto ${produto.nome}?`)) return;

  try {
    await api.removerProduto(produto.id);
    avisar('Produto excluído.');
    await Promise.all([carregarProdutosAdmin(), carregarCatalogo(), carregarDashboard()]);
  } catch (erro) {
    avisar(erro.message, 'erro');
  }
}
