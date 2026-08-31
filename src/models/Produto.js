const fs = require('fs');
const path = require('path');

const arquivo = path.join(__dirname, '..', '..', 'data', 'produtos.json');

class Produto {
  constructor(id, nome, preco, categoriaId, estoque, desconto) {
    this.id = id;
    this.nome = nome;
    this.preco = preco;
    this.categoriaId = categoriaId;
    this.estoque = estoque;
    this.desconto = desconto;
  }

  precoFinal() {
    const valor = this.preco * (1 - this.desconto / 100);
    return Number(valor.toFixed(2));
  }

  static listarTodos() {
    if (!fs.existsSync(arquivo)) {
      return [];
    }
    const dados = JSON.parse(fs.readFileSync(arquivo, 'utf-8'));
    return dados.map(p => new Produto(p.id, p.nome, p.preco, p.categoriaId, p.estoque, p.desconto));
  }

  static salvarTodos(produtos) {
    fs.writeFileSync(arquivo, JSON.stringify(produtos, null, 2));
  }

  static buscarPorId(id) {
    return Produto.listarTodos().find(p => p.id === id);
  }

  static proximoId() {
    const produtos = Produto.listarTodos();
    let maior = 0;
    for (const p of produtos) {
      if (p.id > maior) {
        maior = p.id;
      }
    }
    return maior + 1;
  }
}

module.exports = Produto;
