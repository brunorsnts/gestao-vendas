const Favorito = require('../models/Favorito');
const Usuario = require('../models/Usuario');
const Produto = require('../models/Produto');

function listar(req, res) {
  const usuarioId = parseInt(req.params.usuarioId);

  if (!Usuario.buscarPorId(usuarioId)) {
    return res.status(404).json({ erro: 'Usuário não encontrado' });
  }

  const produtos = Produto.listarTodos();
  const favoritos = Favorito.listarPorUsuario(usuarioId).map(f => {
    const produto = produtos.find(p => p.id === f.produtoId);
    return {
      id: f.id,
      produtoId: f.produtoId,
      nome: produto ? produto.nome : 'Produto removido',
      precoFinal: produto ? produto.precoFinal() : null
    };
  });

  res.json(favoritos);
}

function adicionar(req, res) {
  const { usuarioId, produtoId } = req.body;

  const usuario = Usuario.buscarPorId(Number(usuarioId));
  if (!usuario) {
    return res.status(400).json({ erro: 'Usuário não existe' });
  }

  const produto = Produto.buscarPorId(Number(produtoId));
  if (!produto) {
    return res.status(400).json({ erro: 'Produto não existe' });
  }

  const favoritos = Favorito.listarTodos();
  const jaExiste = favoritos.find(f => f.usuarioId === usuario.id && f.produtoId === produto.id);
  if (jaExiste) {
    return res.status(400).json({ erro: 'Esse produto já está nos favoritos' });
  }

  const novo = new Favorito(Favorito.proximoId(), usuario.id, produto.id);
  favoritos.push(novo);
  Favorito.salvarTodos(favoritos);

  res.status(201).json(novo);
}

function remover(req, res) {
  const usuarioId = parseInt(req.params.usuarioId);
  const produtoId = parseInt(req.params.produtoId);

  const favoritos = Favorito.listarTodos();
  const indice = favoritos.findIndex(f => f.usuarioId === usuarioId && f.produtoId === produtoId);

  if (indice === -1) {
    return res.status(404).json({ erro: 'Favorito não encontrado' });
  }

  favoritos.splice(indice, 1);
  Favorito.salvarTodos(favoritos);

  res.json({ mensagem: 'Favorito removido com sucesso' });
}

module.exports = { listar, adicionar, remover };
