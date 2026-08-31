const Carrinho = require('../models/Carrinho');
const Usuario = require('../models/Usuario');
const Produto = require('../models/Produto');

function montarResposta(carrinho) {
  const produtos = Produto.listarTodos();
  let total = 0;

  const itens = carrinho.itens.map(item => {
    const produto = produtos.find(p => p.id === item.produtoId);
    const precoUnitario = produto ? produto.precoFinal() : 0;
    const subtotal = Number((precoUnitario * item.quantidade).toFixed(2));
    total += subtotal;

    return {
      produtoId: item.produtoId,
      nome: produto ? produto.nome : 'Produto removido',
      precoUnitario: precoUnitario,
      quantidade: item.quantidade,
      subtotal: subtotal
    };
  });

  return {
    id: carrinho.id,
    usuarioId: carrinho.usuarioId,
    itens: itens,
    total: Number(total.toFixed(2))
  };
}

function pegarCarrinho(usuarioId) {
  let carrinho = Carrinho.buscarPorUsuario(usuarioId);
  if (!carrinho) {
    carrinho = new Carrinho(Carrinho.proximoId(), usuarioId, []);
    const carrinhos = Carrinho.listarTodos();
    carrinhos.push(carrinho);
    Carrinho.salvarTodos(carrinhos);
  }
  return carrinho;
}

function ver(req, res) {
  const usuarioId = parseInt(req.params.usuarioId);

  if (!Usuario.buscarPorId(usuarioId)) {
    return res.status(404).json({ erro: 'Usuário não encontrado' });
  }

  res.json(montarResposta(pegarCarrinho(usuarioId)));
}

function adicionarItem(req, res) {
  const usuarioId = parseInt(req.params.usuarioId);
  const { produtoId, quantidade } = req.body;

  if (!Usuario.buscarPorId(usuarioId)) {
    return res.status(404).json({ erro: 'Usuário não encontrado' });
  }

  const produto = Produto.buscarPorId(Number(produtoId));
  if (!produto) {
    return res.status(400).json({ erro: 'Produto não existe' });
  }

  const qtd = Number(quantidade);
  if (!Number.isInteger(qtd) || qtd < 1) {
    return res.status(400).json({ erro: 'Quantidade precisa ser um número inteiro maior que zero' });
  }

  pegarCarrinho(usuarioId);
  const carrinhos = Carrinho.listarTodos();
  const carrinho = carrinhos.find(c => c.usuarioId === usuarioId);

  const item = carrinho.itens.find(i => i.produtoId === produto.id);
  const qtdFinal = (item ? item.quantidade : 0) + qtd;

  if (qtdFinal > produto.estoque) {
    return res.status(400).json({ erro: 'Estoque insuficiente (disponível: ' + produto.estoque + ')' });
  }

  if (item) {
    item.quantidade = qtdFinal;
  } else {
    carrinho.itens.push({ produtoId: produto.id, quantidade: qtd });
  }

  Carrinho.salvarTodos(carrinhos);
  res.status(201).json(montarResposta(carrinho));
}

function atualizarItem(req, res) {
  const usuarioId = parseInt(req.params.usuarioId);
  const produtoId = parseInt(req.params.produtoId);
  const { quantidade } = req.body;

  if (!Usuario.buscarPorId(usuarioId)) {
    return res.status(404).json({ erro: 'Usuário não encontrado' });
  }

  const carrinhos = Carrinho.listarTodos();
  const carrinho = carrinhos.find(c => c.usuarioId === usuarioId);
  const item = carrinho ? carrinho.itens.find(i => i.produtoId === produtoId) : null;

  if (!item) {
    return res.status(404).json({ erro: 'Esse produto não está no carrinho' });
  }

  const qtd = Number(quantidade);
  if (!Number.isInteger(qtd) || qtd < 1) {
    return res.status(400).json({ erro: 'Quantidade precisa ser um número inteiro maior que zero' });
  }

  const produto = Produto.buscarPorId(produtoId);
  if (produto && qtd > produto.estoque) {
    return res.status(400).json({ erro: 'Estoque insuficiente (disponível: ' + produto.estoque + ')' });
  }

  item.quantidade = qtd;
  Carrinho.salvarTodos(carrinhos);
  res.json(montarResposta(carrinho));
}

function removerItem(req, res) {
  const usuarioId = parseInt(req.params.usuarioId);
  const produtoId = parseInt(req.params.produtoId);

  if (!Usuario.buscarPorId(usuarioId)) {
    return res.status(404).json({ erro: 'Usuário não encontrado' });
  }

  const carrinhos = Carrinho.listarTodos();
  const carrinho = carrinhos.find(c => c.usuarioId === usuarioId);

  if (!carrinho || !carrinho.itens.find(i => i.produtoId === produtoId)) {
    return res.status(404).json({ erro: 'Esse produto não está no carrinho' });
  }

  carrinho.itens = carrinho.itens.filter(i => i.produtoId !== produtoId);
  Carrinho.salvarTodos(carrinhos);
  res.json(montarResposta(carrinho));
}

function limpar(req, res) {
  const usuarioId = parseInt(req.params.usuarioId);

  if (!Usuario.buscarPorId(usuarioId)) {
    return res.status(404).json({ erro: 'Usuário não encontrado' });
  }

  const carrinhos = Carrinho.listarTodos();
  const carrinho = carrinhos.find(c => c.usuarioId === usuarioId);

  if (carrinho) {
    carrinho.itens = [];
    Carrinho.salvarTodos(carrinhos);
  }

  res.json({ mensagem: 'Carrinho esvaziado' });
}

module.exports = { ver, adicionarItem, atualizarItem, removerItem, limpar };
