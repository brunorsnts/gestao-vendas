const Usuario = require('../models/Usuario');

function emailValido(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function listar(req, res) {
  res.json(Usuario.listarTodos().map(u => u.semSenha()));
}

function buscarPorId(req, res) {
  const id = parseInt(req.params.id);
  const usuario = Usuario.buscarPorId(id);

  if (!usuario) {
    return res.status(404).json({ erro: 'Usuário não encontrado' });
  }

  res.json(usuario.semSenha());
}

function criar(req, res) {
  const { nome, email, senha } = req.body;

  if (!nome || typeof nome !== 'string' || nome.trim().length < 3) {
    return res.status(400).json({ erro: 'Informe o nome (mínimo 3 letras)' });
  }
  if (!emailValido(email)) {
    return res.status(400).json({ erro: 'Informe um e-mail válido' });
  }
  if (!senha || typeof senha !== 'string' || senha.length < 6) {
    return res.status(400).json({ erro: 'A senha precisa ter pelo menos 6 caracteres' });
  }

  const usuarios = Usuario.listarTodos();
  if (usuarios.find(u => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(400).json({ erro: 'Esse e-mail já está cadastrado' });
  }

  const novo = new Usuario(Usuario.proximoId(), nome.trim(), email.toLowerCase(), senha);
  usuarios.push(novo);
  Usuario.salvarTodos(usuarios);

  res.status(201).json(novo.semSenha());
}

function atualizar(req, res) {
  const id = parseInt(req.params.id);
  const usuarios = Usuario.listarTodos();
  const indice = usuarios.findIndex(u => u.id === id);

  if (indice === -1) {
    return res.status(404).json({ erro: 'Usuário não encontrado' });
  }

  const { nome, email, senha } = req.body;
  const usuario = usuarios[indice];

  if (nome !== undefined) {
    if (typeof nome !== 'string' || nome.trim().length < 3) {
      return res.status(400).json({ erro: 'Nome inválido (mínimo 3 letras)' });
    }
    usuario.nome = nome.trim();
  }
  if (email !== undefined) {
    if (!emailValido(email)) {
      return res.status(400).json({ erro: 'E-mail inválido' });
    }
    const repetido = usuarios.find(u => u.id !== id && u.email.toLowerCase() === email.toLowerCase());
    if (repetido) {
      return res.status(400).json({ erro: 'Esse e-mail já está cadastrado' });
    }
    usuario.email = email.toLowerCase();
  }
  if (senha !== undefined) {
    if (typeof senha !== 'string' || senha.length < 6) {
      return res.status(400).json({ erro: 'A senha precisa ter pelo menos 6 caracteres' });
    }
    usuario.senha = senha;
  }

  Usuario.salvarTodos(usuarios);
  res.json(usuario.semSenha());
}

function deletar(req, res) {
  const id = parseInt(req.params.id);
  const usuarios = Usuario.listarTodos();
  const indice = usuarios.findIndex(u => u.id === id);

  if (indice === -1) {
    return res.status(404).json({ erro: 'Usuário não encontrado' });
  }

  usuarios.splice(indice, 1);
  Usuario.salvarTodos(usuarios);

  res.json({ mensagem: 'Usuário removido com sucesso' });
}

function login(req, res) {
  const { email, senha } = req.body;

  if (!email || !senha) {
    return res.status(400).json({ erro: 'Informe e-mail e senha' });
  }

  const usuario = Usuario.buscarPorEmail(String(email).toLowerCase());

  if (!usuario || usuario.senha !== senha) {
    return res.status(401).json({ erro: 'E-mail ou senha incorretos' });
  }

  const token = Buffer.from(usuario.email + ':' + Date.now()).toString('base64');

  res.json({
    mensagem: 'Login realizado com sucesso',
    usuario: usuario.semSenha(),
    token: token
  });
}

module.exports = { listar, buscarPorId, criar, atualizar, deletar, login };
