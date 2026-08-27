import { Produto } from './Produto.js';
import { validarPercentual, validarTexto } from '../utils/validadores.js';

// E-book, planilha, curso gravado. Não tem estoque e paga taxa da plataforma.
export class ProdutoDigital extends Produto {
  #urlDownload;
  #taxaPlataforma;

  constructor(dados) {
    super({ ...dados, categoria: 'Digital', estoque: 0 });
    this.urlDownload = dados.urlDownload;
    this.taxaPlataforma = dados.taxaPlataforma ?? 0;
  }

  get urlDownload() {
    return this.#urlDownload;
  }

  set urlDownload(valor) {
    this.#urlDownload = validarTexto(valor, 'URL de download', 4, 200);
  }

  get taxaPlataforma() {
    return this.#taxaPlataforma;
  }

  set taxaPlataforma(valor) {
    this.#taxaPlataforma = validarPercentual(valor, 'taxa da plataforma');
  }

  get tipo() {
    return 'digital';
  }

  calcularPrecoFinal() {
    const preco = super.calcularPrecoFinal() * (1 + this.taxaPlataforma / 100);
    return Math.round(preco * 100) / 100;
  }

  descrever() {
    const preco = this.calcularPrecoFinal().toFixed(2).replace('.', ',');
    return `[Digital] ${this.nome} por R$ ${preco} (download imediato)`;
  }

  temEstoquePara() {
    return true;
  }

  baixarEstoque() {
    // produto digital não controla estoque
  }

  paraJSON() {
    return {
      ...super.paraJSON(),
      estoque: null,
      estoqueIlimitado: true,
      urlDownload: this.urlDownload,
      taxaPlataforma: this.taxaPlataforma
    };
  }
}
