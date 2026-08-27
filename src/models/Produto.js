import { ValidacaoError } from '../erros.js';
import {
  validarCategoria,
  validarEstoque,
  validarPercentual,
  validarPreco,
  validarQuantidade,
  validarTexto
} from '../utils/validadores.js';

// Classe base do catálogo. ProdutoPerecivel e ProdutoDigital herdam dela.
export class Produto {
  #nome;
  #preco;
  #categoria;
  #estoque;
  #desconto;

  constructor({ id = null, nome, preco, categoria, estoque = 0, desconto = 0 }) {
    this.id = id;
    this.nome = nome;
    this.preco = preco;
    this.categoria = categoria;
    this.estoque = estoque;
    this.desconto = desconto;
  }

  get nome() {
    return this.#nome;
  }

  set nome(valor) {
    this.#nome = validarTexto(valor, 'nome', 2, 80);
  }

  get preco() {
    return this.#preco;
  }

  set preco(valor) {
    this.#preco = validarPreco(valor);
  }

  get categoria() {
    return this.#categoria;
  }

  set categoria(valor) {
    this.#categoria = validarCategoria(valor);
  }

  get estoque() {
    return this.#estoque;
  }

  set estoque(valor) {
    this.#estoque = validarEstoque(valor);
  }

  get desconto() {
    return this.#desconto;
  }

  set desconto(valor) {
    this.#desconto = validarPercentual(valor);
  }

  get tipo() {
    return 'produto';
  }

  calcularPrecoFinal() {
    return Math.round(this.preco * (1 - this.desconto / 100) * 100) / 100;
  }

  descrever() {
    const preco = this.calcularPrecoFinal().toFixed(2).replace('.', ',');
    return `[${this.categoria}] ${this.nome} por R$ ${preco} (${this.estoque} em estoque)`;
  }

  temEstoquePara(quantidade) {
    return this.estoque >= validarQuantidade(quantidade);
  }

  baixarEstoque(quantidade) {
    const qtd = validarQuantidade(quantidade);
    if (!this.temEstoquePara(qtd)) {
      throw new ValidacaoError(`Estoque insuficiente para ${this.nome}. Disponível: ${this.estoque}.`);
    }
    this.estoque = this.estoque - qtd;
  }

  paraJSON() {
    return {
      id: this.id,
      tipo: this.tipo,
      nome: this.nome,
      preco: this.preco,
      categoria: this.categoria,
      estoque: this.estoque,
      desconto: this.desconto,
      precoFinal: this.calcularPrecoFinal(),
      descricao: this.descrever()
    };
  }
}
