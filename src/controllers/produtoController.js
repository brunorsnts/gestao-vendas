const Produto = require('../models/Produto');
const Categoria = require('../models/Categoria');

function comDetalhes(produto, categorias) {
  const categoria = categorias.find(c => c.id === produto.categoriaId);
  return {
    ...produto,
    precoFinal: produto.precoFinal(),
    categoria: categoria ? categoria.nome : null
  };
}

function listar(req, res) {
  let produtos = Produto.listarTodos();
  const categorias = Categoria.listarTodos();

  if (req.query.categoriaId) {
    produtos = produtos.filter(p => p.categoriaId === parseInt(req.query.categoriaId));
  }
  if (req.query.nome) {
    const busca = String(req.query.nome).toLowerCase();
    produtos = produtos.filter(p => p.nome.toLowerCase().includes(busca));
  }

  const lista = produtos.map(p => comDetalhes(p, categorias));

  if (req.query.pagina || req.query.limite) {
    const pagina = req.query.pagina ? parseInt(req.query.pagina) : 1;
    const limite = req.query.limite ? parseInt(req.query.limite) : 5;

    if (isNaN(pagina) || isNaN(limite) || pagina < 1 || limite < 1) {
      return res.status(400).json({ erro: 'pagina e limite precisam ser números maiores que zero' });
    }

    const inicio = (pagina - 1) * limite;
    return res.json({
      pagina: pagina,
      limite: limite,
      total: lista.length,
      totalPaginas: Math.ceil(lista.length / limite),
      produtos: lista.slice(inicio, inicio + limite)
    });
  }

  res.json(lista);
}

function buscarPorId(req, res) {
  const id = parseInt(req.params.id);
  const produto = Produto.buscarPorId(id);

  if (!produto) {
    return res.status(404).json({ erro: 'Produto não encontrado' });
  }

  res.json(comDetalhes(produto, Categoria.listarTodos()));
}

function validarCampos(dados, obrigatorio) {
  const { nome, preco, categoriaId, estoque, desconto } = dados;

  if (obrigatorio && (!nome || preco === undefined || categoriaId === undefined)) {
    return 'Informe nome, preco e categoriaId';
  }
  if (nome !== undefined && (typeof nome !== 'string' || nome.trim().length < 2)) {
    return 'Nome inválido (mínimo 2 letras)';
  }
  if (preco !== undefined && (isNaN(Number(preco)) || Number(preco) <= 0)) {
    return 'O preço deve ser um número maior que zero';
  }
  if (categoriaId !== undefined && !Categoria.buscarPorId(Number(categoriaId))) {
    return 'Categoria não existe, cadastre ela primeiro';
  }
  if (estoque !== undefined && (!Number.isInteger(Number(estoque)) || Number(estoque) < 0)) {
    return 'Estoque precisa ser um número inteiro maior ou igual a zero';
  }
  if (desconto !== undefined && (isNaN(Number(desconto)) || Number(desconto) < 0 || Number(desconto) > 100)) {
    return 'Desconto precisa estar entre 0 e 100';
  }

  return null;
}

function criar(req, res) {
  const erro = validarCampos(req.body, true);
  if (erro) {
    return res.status(400).json({ erro: erro });
  }

  const { nome, preco, categoriaId, estoque, desconto } = req.body;
  const produtos = Produto.listarTodos();
  const novo = new Produto(
    Produto.proximoId(),
    nome.trim(),
    Number(preco),
    Number(categoriaId),
    Number(estoque) || 0,
    Number(desconto) || 0
  );

  produtos.push(novo);
  Produto.salvarTodos(produtos);

  res.status(201).json(comDetalhes(novo, Categoria.listarTodos()));
}

function atualizar(req, res) {
  const id = parseInt(req.params.id);
  const produtos = Produto.listarTodos();
  const indice = produtos.findIndex(p => p.id === id);

  if (indice === -1) {
    return res.status(404).json({ erro: 'Produto não encontrado' });
  }

  const erro = validarCampos(req.body, false);
  if (erro) {
    return res.status(400).json({ erro: erro });
  }

  const { nome, preco, categoriaId, estoque, desconto } = req.body;
  const produto = produtos[indice];

  if (nome !== undefined) produto.nome = nome.trim();
  if (preco !== undefined) produto.preco = Number(preco);
  if (categoriaId !== undefined) produto.categoriaId = Number(categoriaId);
  if (estoque !== undefined) produto.estoque = Number(estoque);
  if (desconto !== undefined) produto.desconto = Number(desconto);

  Produto.salvarTodos(produtos);
  res.json(comDetalhes(produto, Categoria.listarTodos()));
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
