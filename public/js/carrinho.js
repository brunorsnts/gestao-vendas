// Estado do carrinho. Fica separado da tela para o catálogo poder mexer nele.
const itens = [];

export function listarItens() {
  return itens;
}

export function estaVazio() {
  return itens.length === 0;
}

export function quantidadeTotal() {
  return itens.reduce((soma, item) => soma + item.quantidade, 0);
}

function limiteDe(produto) {
  return produto.estoqueIlimitado ? Infinity : Number(produto.estoque ?? 0);
}

export function adicionar(produto, quantidade = 1) {
  const existente = itens.find((item) => item.produto.id === produto.id);
  const total = (existente?.quantidade ?? 0) + Number(quantidade);

  if (total > limiteDe(produto)) {
    throw new Error(`Estoque insuficiente para ${produto.nome}. Disponível: ${limiteDe(produto)}.`);
  }

  if (existente) {
    existente.quantidade = total;
  } else {
    itens.push({ produto, quantidade: Number(quantidade) });
  }
}

export function alterarQuantidade(produtoId, quantidade) {
  const item = itens.find((i) => i.produto.id === produtoId);
  if (!item) return;

  if (!Number.isInteger(quantidade) || quantidade < 1) {
    throw new Error('A quantidade deve ser um número inteiro maior que zero.');
  }
  if (quantidade > limiteDe(item.produto)) {
    throw new Error(`Estoque insuficiente para ${item.produto.nome}.`);
  }
  item.quantidade = quantidade;
}

export function remover(produtoId) {
  const indice = itens.findIndex((item) => item.produto.id === produtoId);
  if (indice >= 0) itens.splice(indice, 1);
}

export function limpar() {
  itens.length = 0;
}

export function calcularSubtotal() {
  const total = itens.reduce((soma, item) => soma + item.produto.precoFinal * item.quantidade, 0);
  return Math.round(total * 100) / 100;
}

export function calcularTotal(desconto = 0) {
  const total = calcularSubtotal() * (1 - Number(desconto || 0) / 100);
  return Math.round(total * 100) / 100;
}

export function paraPedido() {
  return itens.map((item) => ({ produtoId: item.produto.id, quantidade: item.quantidade }));
}
