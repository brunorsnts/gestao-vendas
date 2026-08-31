const fs = require('fs');
const path = require('path');

const arquivo = path.join(__dirname, '..', '..', 'data', 'carrinhos.json');

class Carrinho {
  constructor(id, usuarioId, itens) {
    this.id = id;
    this.usuarioId = usuarioId;
    this.itens = itens;
  }

  static listarTodos() {
    if (!fs.existsSync(arquivo)) {
      return [];
    }
    const dados = JSON.parse(fs.readFileSync(arquivo, 'utf-8'));
    return dados.map(c => new Carrinho(c.id, c.usuarioId, c.itens));
  }

  static salvarTodos(carrinhos) {
    fs.writeFileSync(arquivo, JSON.stringify(carrinhos, null, 2));
  }

  static buscarPorUsuario(usuarioId) {
    return Carrinho.listarTodos().find(c => c.usuarioId === usuarioId);
  }

  static proximoId() {
    const carrinhos = Carrinho.listarTodos();
    let maior = 0;
    for (const c of carrinhos) {
      if (c.id > maior) {
        maior = c.id;
      }
    }
    return maior + 1;
  }
}

module.exports = Carrinho;
