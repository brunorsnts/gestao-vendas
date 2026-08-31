const Pedido = require('../models/Pedido');
const Produto = require('../models/Produto');

const STATUS_VALIDOS = ['pendente', 'pago', 'enviado', 'entregue', 'cancelado'];

function listar(req, res) {
  res.json(Pedido.listarTodos());
}

function buscarPorId(req, res) {
  const id = parseInt(req.params.id);
  const pedido = Pedido.buscarPorId(id);

  if (!pedido) {
    return res.status(404).json({ erro: 'Pedido não encontrado' });
  }

  res.json(pedido);
}

function criar(req, res) {
  const { cliente, endereco, itens } = req.body;

  if (!cliente || cliente.trim().length < 3) {
    return res.status(400).json({ erro: 'Informe o nome do cliente (mínimo 3 letras)' });
  }
  if (!itens || !Array.isArray(itens) || itens.length === 0) {
    return res.status(400).json({ erro: 'O pedido precisa ter pelo menos um item' });
  }

  const produtos = Produto.listarTodos();
  const itensDoPedido = [];
  let total = 0;

  for (const item of itens) {
    const produto = produtos.find(p => p.id === Number(item.produtoId));
    const quantidade = Number(item.quantidade);

    if (!produto) {
      return res.status(400).json({ erro: 'Produto ' + item.produtoId + ' não existe' });
    }
    if (!quantidade || quantidade < 1) {
      return res.status(400).json({ erro: 'Quantidade inválida para ' + produto.nome });
    }
    if (produto.estoque < quantidade) {
      return res.status(400).json({
        erro: 'Estoque insuficiente de ' + produto.nome + ' (disponível: ' + produto.estoque + ')'
      });
    }

    const subtotal = Number((produto.precoFinal() * quantidade).toFixed(2));
    itensDoPedido.push({
      produtoId: produto.id,
      nome: produto.nome,
      precoUnitario: produto.precoFinal(),
      quantidade: quantidade,
      subtotal: subtotal
    });
    total += subtotal;
  }

  for (const item of itensDoPedido) {
    const produto = produtos.find(p => p.id === item.produtoId);
    produto.estoque -= item.quantidade;
  }
  Produto.salvarTodos(produtos);

  const pedidos = Pedido.listarTodos();
  const novo = new Pedido(
    Pedido.proximoId(),
    cliente.trim(),
    endereco || '',
    itensDoPedido,
    Number(total.toFixed(2)),
    'pendente',
    new Date().toISOString()
  );

  pedidos.push(novo);
  Pedido.salvarTodos(pedidos);

  res.status(201).json(novo);
}

function atualizar(req, res) {
  const id = parseInt(req.params.id);
  const pedidos = Pedido.listarTodos();
  const indice = pedidos.findIndex(p => p.id === id);

  if (indice === -1) {
    return res.status(404).json({ erro: 'Pedido não encontrado' });
  }

  const { cliente, endereco, status } = req.body;
  const pedido = pedidos[indice];

  if (status !== undefined) {
    if (!STATUS_VALIDOS.includes(status)) {
      return res.status(400).json({ erro: 'Status inválido. Use: ' + STATUS_VALIDOS.join(', ') });
    }
    pedido.status = status;
  }
  if (cliente !== undefined) pedido.cliente = cliente;
  if (endereco !== undefined) pedido.endereco = endereco;

  Pedido.salvarTodos(pedidos);
  res.json(pedido);
}

function deletar(req, res) {
  const id = parseInt(req.params.id);
  const pedidos = Pedido.listarTodos();
  const indice = pedidos.findIndex(p => p.id === id);

  if (indice === -1) {
    return res.status(404).json({ erro: 'Pedido não encontrado' });
  }

  // devolve os itens para o estoque antes de apagar
  const produtos = Produto.listarTodos();
  for (const item of pedidos[indice].itens) {
    const produto = produtos.find(p => p.id === item.produtoId);
    if (produto) {
      produto.estoque += item.quantidade;
    }
  }
  Produto.salvarTodos(produtos);

  pedidos.splice(indice, 1);
  Pedido.salvarTodos(pedidos);

  res.json({ mensagem: 'Pedido removido com sucesso' });
}

module.exports = { listar, buscarPorId, criar, atualizar, deletar };
