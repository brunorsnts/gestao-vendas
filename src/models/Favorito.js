const fs = require('fs');
const path = require('path');

const arquivo = path.join(__dirname, '..', '..', 'data', 'favoritos.json');

class Favorito {
  constructor(id, usuarioId, produtoId) {
    this.id = id;
    this.usuarioId = usuarioId;
    this.produtoId = produtoId;
  }

  static listarTodos() {
    if (!fs.existsSync(arquivo)) {
      return [];
    }
    const dados = JSON.parse(fs.readFileSync(arquivo, 'utf-8'));
    return dados.map(f => new Favorito(f.id, f.usuarioId, f.produtoId));
  }

  static salvarTodos(favoritos) {
    fs.writeFileSync(arquivo, JSON.stringify(favoritos, null, 2));
  }

  static listarPorUsuario(usuarioId) {
    return Favorito.listarTodos().filter(f => f.usuarioId === usuarioId);
  }

  static proximoId() {
    const favoritos = Favorito.listarTodos();
    let maior = 0;
    for (const f of favoritos) {
      if (f.id > maior) {
        maior = f.id;
      }
    }
    return maior + 1;
  }
}

module.exports = Favorito;
