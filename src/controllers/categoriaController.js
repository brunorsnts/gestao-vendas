const Categoria = require('../models/Categoria');
const Produto = require('../models/Produto');

function listar(req, res) {
  res.json(Categoria.listarTodos());
}

function buscarPorId(req, res) {
  const id = parseInt(req.params.id);
  const categoria = Categoria.buscarPorId(id);

  if (!categoria) {
    return res.status(404).json({ erro: 'Categoria não encontrada' });
  }

  res.json(categoria);
}

function listarProdutos(req, res) {
  const id = parseInt(req.params.id);
  const categoria = Categoria.buscarPorId(id);

  if (!categoria) {
    return res.status(404).json({ erro: 'Categoria não encontrada' });
  }

  const produtos = Produto.listarTodos().filter(p => p.categoriaId === id);
  res.json(produtos.map(p => ({ ...p, precoFinal: p.precoFinal(), categoria: categoria.nome })));
}

function criar(req, res) {
  const { nome, descricao } = req.body;

  if (!nome || typeof nome !== 'string' || nome.trim().length < 2) {
    return res.status(400).json({ erro: 'Informe o nome da categoria (mínimo 2 letras)' });
  }

  const categorias = Categoria.listarTodos();
  const jaExiste = categorias.find(c => c.nome.toLowerCase() === nome.trim().toLowerCase());
  if (jaExiste) {
    return res.status(400).json({ erro: 'Já existe uma categoria com esse nome' });
  }

  const nova = new Categoria(Categoria.proximoId(), nome.trim(), descricao || '');
  categorias.push(nova);
  Categoria.salvarTodos(categorias);

  res.status(201).json(nova);
}

function atualizar(req, res) {
  const id = parseInt(req.params.id);
  const categorias = Categoria.listarTodos();
  const indice = categorias.findIndex(c => c.id === id);

  if (indice === -1) {
    return res.status(404).json({ erro: 'Categoria não encontrada' });
  }

  const { nome, descricao } = req.body;
  const categoria = categorias[indice];

  if (nome !== undefined) {
    if (typeof nome !== 'string' || nome.trim().length < 2) {
      return res.status(400).json({ erro: 'Nome inválido (mínimo 2 letras)' });
    }
    const repetida = categorias.find(c => c.id !== id && c.nome.toLowerCase() === nome.trim().toLowerCase());
    if (repetida) {
      return res.status(400).json({ erro: 'Já existe uma categoria com esse nome' });
    }
    categoria.nome = nome.trim();
  }
  if (descricao !== undefined) categoria.descricao = descricao;

  Categoria.salvarTodos(categorias);
  res.json(categoria);
}

function deletar(req, res) {
  const id = parseInt(req.params.id);
  const categorias = Categoria.listarTodos();
  const indice = categorias.findIndex(c => c.id === id);

  if (indice === -1) {
    return res.status(404).json({ erro: 'Categoria não encontrada' });
  }

  const produtosUsando = Produto.listarTodos().filter(p => p.categoriaId === id);
  if (produtosUsando.length > 0) {
    return res.status(400).json({
      erro: 'Não dá para excluir: existem ' + produtosUsando.length + ' produto(s) nessa categoria'
    });
  }

  categorias.splice(indice, 1);
  Categoria.salvarTodos(categorias);

  res.json({ mensagem: 'Categoria removida com sucesso' });
}

module.exports = { listar, buscarPorId, listarProdutos, criar, atualizar, deletar };
