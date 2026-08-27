import { Produto } from './Produto.js';
import { validarData } from '../utils/validadores.js';

// Produto com data de validade. Quanto mais perto de vencer, maior o desconto.
export class ProdutoPerecivel extends Produto {
  #validade;

  constructor(dados) {
    super(dados);
    this.validade = dados.validade;
  }

  get validade() {
    return this.#validade;
  }

  set validade(valor) {
    this.#validade = validarData(valor);
  }

  get tipo() {
    return 'perecivel';
  }

  diasAteVencer() {
    const hoje = new Date();
    const inicioDeHoje = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
    const vencimento = new Date(`${this.validade}T00:00:00`);
    return Math.round((vencimento - inicioDeHoje) / (24 * 60 * 60 * 1000));
  }

  get vencido() {
    return this.diasAteVencer() < 0;
  }

  descontoPorValidade() {
    const dias = this.diasAteVencer();
    if (dias < 0) return 0;
    if (dias <= 3) return 30;
    if (dias <= 7) return 15;
    if (dias <= 15) return 5;
    return 0;
  }

  calcularPrecoFinal() {
    const preco = super.calcularPrecoFinal() * (1 - this.descontoPorValidade() / 100);
    return Math.round(preco * 100) / 100;
  }

  descrever() {
    if (this.vencido) return `${super.descrever()} | VENCIDO em ${this.validade}`;
    const extra = this.descontoPorValidade();
    if (extra > 0) return `${super.descrever()} | ${extra}% off, vence em ${this.validade}`;
    return `${super.descrever()} | válido até ${this.validade}`;
  }

  temEstoquePara(quantidade) {
    return !this.vencido && super.temEstoquePara(quantidade);
  }

  paraJSON() {
    return {
      ...super.paraJSON(),
      validade: this.validade,
      diasAteVencer: this.diasAteVencer(),
      descontoPorValidade: this.descontoPorValidade(),
      vencido: this.vencido
    };
  }
}
