const fs = require('fs');
const path = require('path');

const arquivo = path.join(__dirname, '..', '..', 'data', 'usuarios.json');

class Usuario {
  constructor(id, nome, email, senha) {
    this.id = id;
    this.nome = nome;
    this.email = email;
    this.senha = senha;
  }

  semSenha() {
    return { id: this.id, nome: this.nome, email: this.email };
  }

  static listarTodos() {
    if (!fs.existsSync(arquivo)) {
      return [];
    }
    const dados = JSON.parse(fs.readFileSync(arquivo, 'utf-8'));
    return dados.map(u => new Usuario(u.id, u.nome, u.email, u.senha));
  }

  static salvarTodos(usuarios) {
    fs.writeFileSync(arquivo, JSON.stringify(usuarios, null, 2));
  }

  static buscarPorId(id) {
    return Usuario.listarTodos().find(u => u.id === id);
  }

  static buscarPorEmail(email) {
    return Usuario.listarTodos().find(u => u.email === email);
  }

  static proximoId() {
    const usuarios = Usuario.listarTodos();
    let maior = 0;
    for (const u of usuarios) {
      if (u.id > maior) {
        maior = u.id;
      }
    }
    return maior + 1;
  }
}

module.exports = Usuario;
