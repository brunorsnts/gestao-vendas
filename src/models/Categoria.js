const fs = require('fs');
const path = require('path');

const arquivo = path.join(__dirname, '..', '..', 'data', 'categorias.json');

class Categoria {
  constructor(id, nome, descricao) {
    this.id = id;
    this.nome = nome;
    this.descricao = descricao;
  }

  static listarTodos() {
    if (!fs.existsSync(arquivo)) {
      return [];
    }
    const dados = JSON.parse(fs.readFileSync(arquivo, 'utf-8'));
    return dados.map(c => new Categoria(c.id, c.nome, c.descricao));
  }

  static salvarTodos(categorias) {
    fs.writeFileSync(arquivo, JSON.stringify(categorias, null, 2));
  }

  static buscarPorId(id) {
    return Categoria.listarTodos().find(c => c.id === id);
  }

  static proximoId() {
    const categorias = Categoria.listarTodos();
    let maior = 0;
    for (const c of categorias) {
      if (c.id > maior) {
        maior = c.id;
      }
    }
    return maior + 1;
  }
}

module.exports = Categoria;
