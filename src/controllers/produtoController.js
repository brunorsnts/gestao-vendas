const Produto = require('../models/Produto');

function comPrecoFinal(produto) {
  return { ...produto, precoFinal: produto.precoFinal() };
}

function listar(req, res) {
  const produtos = Produto.listarTodos();
  res.json(produtos.map(comPrecoFinal));
}

function buscarPorId(req, res) {
  const id = parseInt(req.params.id);
  const produto = Produto.buscarPorId(id);

  if (!produto) {
    return res.status(404).json({ erro: 'Produto não encontrado' });
  }

  res.json(comPrecoFinal(produto));
}

function criar(req, res) {
  const { nome, preco, categoria, estoque, desconto } = req.body;

  if (!nome || !preco || !categoria) {
    return res.status(400).json({ erro: 'Informe nome, preco e categoria' });
  }
  if (Number(preco) <= 0) {
    return res.status(400).json({ erro: 'O preço deve ser maior que zero' });
  }

  const produtos = Produto.listarTodos();
  const novo = new Produto(
    Produto.proximoId(),
    nome,
    Number(preco),
    categoria,
    Number(estoque) || 0,
    Number(desconto) || 0
  );

  produtos.push(novo);
  Produto.salvarTodos(produtos);

  res.status(201).json(comPrecoFinal(novo));
}

function atualizar(req, res) {
  const id = parseInt(req.params.id);
  const produtos = Produto.listarTodos();
  const indice = produtos.findIndex(p => p.id === id);

  if (indice === -1) {
    return res.status(404).json({ erro: 'Produto não encontrado' });
  }

  const { nome, preco, categoria, estoque, desconto } = req.body;
  const produto = produtos[indice];

  if (nome !== undefined) produto.nome = nome;
  if (preco !== undefined) {
    if (Number(preco) <= 0) {
      return res.status(400).json({ erro: 'O preço deve ser maior que zero' });
    }
    produto.preco = Number(preco);
  }
  if (categoria !== undefined) produto.categoria = categoria;
  if (estoque !== undefined) produto.estoque = Number(estoque);
  if (desconto !== undefined) produto.desconto = Number(desconto);

  Produto.salvarTodos(produtos);
  res.json(comPrecoFinal(produto));
}

function deletar(req, res) {
  const id = parseInt(req.params.id);
  const produtos = Produto.listarTodos();
  const indice = produtos.findIndex(p => p.id === id);

  if (indice === -1) {
    return res.status(404).json({ erro: 'Produto não encontrado' });
  }

  produtos.splice(indice, 1);
  Produto.salvarTodos(produtos);

  res.json({ mensagem: 'Produto removido com sucesso' });
}

module.exports = { listar, buscarPorId, criar, atualizar, deletar };
