import { ItemPedido } from './ItemPedido.js';
import { ValidacaoError } from '../erros.js';
import { validarCep, validarPercentual, validarTexto } from '../utils/validadores.js';

export const STATUS = ['aberto', 'confirmado', 'cancelado'];

export class Pedido {
  #cliente;
  #desconto;
  #status;

  constructor({
    id = null,
    cliente,
    endereco = null,
    itens = [],
    desconto = 0,
    status = 'aberto',
    criadoEm = new Date().toISOString()
  }) {
    this.id = id;
    this.cliente = cliente;
    this.endereco = endereco;
    this.desconto = desconto;
    this.status = status;
    this.criadoEm = criadoEm;
    this.itens = itens.map((item) => (item instanceof ItemPedido ? item : new ItemPedido(item)));
  }

  get cliente() {
    return this.#cliente;
  }

  set cliente(valor) {
    this.#cliente = validarTexto(valor, 'cliente', 3, 80);
  }

  get desconto() {
    return this.#desconto;
  }

  set desconto(valor) {
    this.#desconto = validarPercentual(valor, 'desconto do pedido');
  }

  get status() {
    return this.#status;
  }

  set status(valor) {
    const texto = String(valor ?? '').toLowerCase();
    if (!STATUS.includes(texto)) {
      throw new ValidacaoError(`Status inválido: ${valor}. Use ${STATUS.join(', ')}.`);
    }
    this.#status = texto;
  }

  definirEndereco(endereco) {
    this.endereco = {
      cep: validarCep(endereco.cep),
      logradouro: endereco.logradouro ?? '',
      bairro: endereco.bairro ?? '',
      cidade: endereco.cidade ?? '',
      uf: endereco.uf ?? '',
      numero: endereco.numero ? String(endereco.numero).trim() : ''
    };
  }

  adicionarItem(produto, quantidade = 1) {
    const item = ItemPedido.deProduto(produto, quantidade);
    const existente = this.itens.find((i) => i.produtoId === item.produtoId);
    const total = existente ? existente.quantidade + item.quantidade : item.quantidade;

    if (!produto.temEstoquePara(total)) {
      throw new ValidacaoError(`Estoque insuficiente para ${produto.nome}.`);
    }

    if (existente) {
      existente.quantidade = total;
    } else {
      this.itens.push(item);
    }
  }

  get quantidadeDeItens() {
    return this.itens.reduce((soma, item) => soma + item.quantidade, 0);
  }

  calcularSubtotal() {
    const total = this.itens.reduce((soma, item) => soma + item.calcularSubtotal(), 0);
    return Math.round(total * 100) / 100;
  }

  calcularValorDoDesconto() {
    const valor = (this.calcularSubtotal() * this.desconto) / 100;
    return Math.round(valor * 100) / 100;
  }

  calcularTotal() {
    return Math.round((this.calcularSubtotal() - this.calcularValorDoDesconto()) * 100) / 100;
  }

  confirmar() {
    if (this.itens.length === 0) {
      throw new ValidacaoError('O pedido precisa de pelo menos um item.');
    }
    if (!this.endereco) {
      throw new ValidacaoError('O pedido precisa de um endereço de entrega válido.');
    }
    this.status = 'confirmado';
  }

  paraJSON() {
    return {
      id: this.id,
      cliente: this.cliente,
      endereco: this.endereco,
      itens: this.itens.map((item) => item.paraJSON()),
      quantidadeDeItens: this.quantidadeDeItens,
      subtotal: this.calcularSubtotal(),
      desconto: this.desconto,
      valorDesconto: this.calcularValorDoDesconto(),
      total: this.calcularTotal(),
      status: this.status,
      criadoEm: this.criadoEm
    };
  }
}
