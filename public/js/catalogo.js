import { api } from './api.js';
import * as carrinho from './carrinho.js';
import { avisar, blocoVazio, formatarMoeda } from './formatadores.js';

const CATEGORIAS = ['Alimentos', 'Bebidas', 'Limpeza', 'Higiene', 'Digital', 'Outros'];

let aoMudarCarrinho = () => {};

export function iniciarCatalogo(callbackCarrinho) {
  aoMudarCarrinho = callbackCarrinho;

  const seletor = document.getElementById('filtro-categoria');
  for (const categoria of CATEGORIAS) {
    const opcao = document.createElement('option');
    opcao.value = categoria;
    opcao.textContent = categoria;
    seletor.appendChild(opcao);
  }

  seletor.addEventListener('change', carregarCatalogo);
  document.getElementById('filtro-termo').addEventListener('input', carregarCatalogo);
}

export async function carregarCatalogo() {
  const container = document.getElementById('catalogo');
  const filtros = {
    termo: document.getElementById('filtro-termo').value,
    categoria: document.getElementById('filtro-categoria').value
  };

  let produtos;
  try {
    produtos = await api.listarProdutos(filtros);
  } catch (erro) {
    container.replaceChildren(blocoVazio(erro.message));
    return;
  }

  if (produtos.length === 0) {
    container.replaceChildren(blocoVazio('Nenhum produto encontrado.'));
    return;
  }

  container.replaceChildren(...produtos.map(montarCartao));
}

function montarCartao(produto) {
  const card = document.createElement('article');
  card.className = 'produto';

  const topo = document.createElement('div');
  topo.className = 'produto__topo';

  const categoria = document.createElement('span');
  categoria.className = 'categoria';
  categoria.textContent = produto.categoria;
  topo.appendChild(categoria);

  const etiqueta = montarEtiqueta(produto);
  if (etiqueta) topo.appendChild(etiqueta);

  const nome = document.createElement('span');
  nome.className = 'nome';
  nome.textContent = produto.nome;

  const preco = document.createElement('div');
  preco.className = 'preco';
  preco.textContent = formatarMoeda(produto.precoFinal);
  if (produto.precoFinal < produto.preco) {
    const antigo = document.createElement('span');
    antigo.className = 'preco-antigo';
    antigo.textContent = formatarMoeda(produto.preco);
    preco.appendChild(antigo);
  }

  const detalhe = document.createElement('span');
  detalhe.className = 'detalhe';
  detalhe.textContent = montarDetalhe(produto);

  const quantidade = document.createElement('input');
  quantidade.type = 'number';
  quantidade.min = '1';
  quantidade.value = '1';
  quantidade.className = 'quantidade';
  quantidade.setAttribute('aria-label', `Quantidade de ${produto.nome}`);

  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'botao botao--pequeno';
  botao.textContent = 'Adicionar';

  if (produto.vencido || (!produto.estoqueIlimitado && produto.estoque <= 0)) {
    botao.disabled = true;
    quantidade.disabled = true;
    botao.textContent = produto.vencido ? 'Vencido' : 'Sem estoque';
  }

  botao.addEventListener('click', () => {
    try {
      carrinho.adicionar(produto, Number(quantidade.value));
      avisar(`${produto.nome} adicionado ao carrinho.`);
      aoMudarCarrinho();
    } catch (erro) {
      avisar(erro.message, 'erro');
    }
  });

  const acoes = document.createElement('div');
  acoes.className = 'linha__acoes';
  acoes.append(quantidade, botao);

  card.append(topo, nome, preco, detalhe, acoes);
  return card;
}

function montarEtiqueta(produto) {
  let texto = null;
  let classe = 'tag tag--promo';

  if (produto.tipo === 'digital') {
    texto = 'digital';
    classe = 'tag tag--digital';
  } else if (produto.descontoPorValidade > 0) {
    texto = `${produto.descontoPorValidade}% off validade`;
  } else if (produto.desconto > 0) {
    texto = `${produto.desconto}% off`;
  }

  if (!texto) return null;

  const tag = document.createElement('span');
  tag.className = classe;
  tag.textContent = texto;
  return tag;
}

function montarDetalhe(produto) {
  if (produto.tipo === 'digital') return 'Download imediato';
  if (produto.tipo === 'perecivel') {
    if (produto.vencido) return `Vencido em ${produto.validade}`;
    return `${produto.estoque} em estoque | vence em ${produto.diasAteVencer} dia(s)`;
  }
  return `${produto.estoque} em estoque`;
}
