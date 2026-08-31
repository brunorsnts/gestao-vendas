const Pedido = require('../models/Pedido');
const Produto = require('../models/Produto');
const Usuario = require('../models/Usuario');
const Carrinho = require('../models/Carrinho');

const STATUS_VALIDOS = ['pendente', 'pago', 'enviado', 'entregue', 'cancelado'];

function listar(req, res) {
  const pedidos = Pedido.listarTodos();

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
      total: pedidos.length,
      totalPaginas: Math.ceil(pedidos.length / limite),
      pedidos: pedidos.slice(inicio, inicio + limite)
    });
  }

  res.json(pedidos);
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
  const { cliente, endereco, usuarioId } = req.body;
  let itens = req.body.itens;
  let usuario = null;
  let veioDoCarrinho = false;

  if (usuarioId !== undefined) {
    usuario = Usuario.buscarPorId(Number(usuarioId));
    if (!usuario) {
      return res.status(400).json({ erro: 'Usuário não existe' });
    }
  }

  // se não mandou itens mas mandou o usuário, usa o carrinho dele
  if ((itens === undefined || itens === null) && usuario) {
    const carrinho = Carrinho.buscarPorUsuario(usuario.id);
    if (!carrinho || carrinho.itens.length === 0) {
      return res.status(400).json({ erro: 'O carrinho desse usuário está vazio' });
    }
    itens = carrinho.itens;
    veioDoCarrinho = true;
  }

  const nomeCliente = cliente || (usuario ? usuario.nome : '');
  if (!nomeCliente || String(nomeCliente).trim().length < 3) {
    return res.status(400).json({ erro: 'Informe o nome do cliente (mínimo 3 letras)' });
  }

  if (!Array.isArray(itens) || itens.length === 0) {
    return res.status(400).json({ erro: 'itens precisa ser uma lista com pelo menos um item' });
  }

  const produtos = Produto.listarTodos();
  const itensDoPedido = [];
  let total = 0;

  for (const item of itens) {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      return res.status(400).json({ erro: 'Cada item precisa ser um objeto com produtoId e quantidade' });
    }

    const produto = produtos.find(p => p.id === Number(item.produtoId));
    const quantidade = Number(item.quantidade);

    if (!produto) {
      return res.status(400).json({ erro: 'Produto ' + item.produtoId + ' não existe' });
    }
    if (!Number.isInteger(quantidade) || quantidade < 1) {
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
    String(nomeCliente).trim(),
    endereco || '',
    itensDoPedido,
    Number(total.toFixed(2)),
    'pendente',
    new Date().toISOString(),
    usuario ? usuario.id : null
  );

  pedidos.push(novo);
  Pedido.salvarTodos(pedidos);

  if (veioDoCarrinho) {
    const carrinhos = Carrinho.listarTodos();
    const carrinho = carrinhos.find(c => c.usuarioId === usuario.id);
    carrinho.itens = [];
    Carrinho.salvarTodos(carrinhos);
  }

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
  if (cliente !== undefined) {
    if (typeof cliente !== 'string' || cliente.trim().length < 3) {
      return res.status(400).json({ erro: 'Nome do cliente inválido (mínimo 3 letras)' });
    }
    pedido.cliente = cliente.trim();
  }
  if (endereco !== undefined) pedido.endereco = endereco;

  Pedido.salvarTodos(pedidos);
  res.json(pedido);
}

function atualizarStatus(req, res) {
  const id = parseInt(req.params.id);
  const pedidos = Pedido.listarTodos();
  const indice = pedidos.findIndex(p => p.id === id);

  if (indice === -1) {
    return res.status(404).json({ erro: 'Pedido não encontrado' });
  }

  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ erro: 'Informe o status' });
  }
  if (!STATUS_VALIDOS.includes(status)) {
    return res.status(400).json({ erro: 'Status inválido. Use: ' + STATUS_VALIDOS.join(', ') });
  }

  const pedido = pedidos[indice];

  if (pedido.status === 'cancelado' || pedido.status === 'entregue') {
    return res.status(400).json({ erro: 'Pedido ' + pedido.status + ' não pode mais mudar de status' });
  }

  pedido.status = status;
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

module.exports = { listar, buscarPorId, criar, atualizar, atualizarStatus, deletar };
