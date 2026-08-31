const fs = require('fs');
const path = require('path');

const arquivo = path.join(__dirname, '..', '..', 'data', 'pedidos.json');

class Pedido {
  constructor(id, cliente, endereco, itens, total, status, data, usuarioId) {
    this.id = id;
    this.cliente = cliente;
    this.endereco = endereco;
    this.itens = itens;
    this.total = total;
    this.status = status;
    this.data = data;
    this.usuarioId = usuarioId || null;
  }

  static listarTodos() {
    if (!fs.existsSync(arquivo)) {
      return [];
    }
    const dados = JSON.parse(fs.readFileSync(arquivo, 'utf-8'));
    return dados.map(p => new Pedido(p.id, p.cliente, p.endereco, p.itens, p.total, p.status, p.data, p.usuarioId));
  }

  static salvarTodos(pedidos) {
    fs.writeFileSync(arquivo, JSON.stringify(pedidos, null, 2));
  }

  static buscarPorId(id) {
    return Pedido.listarTodos().find(p => p.id === id);
  }

  static proximoId() {
    const pedidos = Pedido.listarTodos();
    let maior = 0;
    for (const p of pedidos) {
      if (p.id > maior) {
        maior = p.id;
      }
    }
    return maior + 1;
  }
}

module.exports = Pedido;
