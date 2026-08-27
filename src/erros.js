// Erros próprios do sistema. O campo status é usado pelo tratador de erros
// do Express para devolver o código HTTP certo.

export class ValidacaoError extends Error {
  constructor(mensagem) {
    super(mensagem);
    this.name = 'ValidacaoError';
    this.status = 400;
  }
}

export class NaoEncontradoError extends Error {
  constructor(mensagem) {
    super(mensagem);
    this.name = 'NaoEncontradoError';
    this.status = 404;
  }
}

export class ServicoExternoError extends Error {
  constructor(mensagem) {
    super(mensagem);
    this.name = 'ServicoExternoError';
    this.status = 502;
  }
}
