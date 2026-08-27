import { validarPreco, validarQuantidade, validarTexto } from '../utils/validadores.js';

// Uma linha do pedido. Guarda o preço do momento da compra.
export class ItemPedido {
  constructor({ produtoId, nome, precoUnitario, quantidade }) {
    this.produtoId = Number(produtoId);
    this.nome = validarTexto(nome, 'nome do item', 2, 80);
    this.precoUnitario = validarPreco(precoUnitario, 'preço unitário');
    this.quantidade = validarQuantidade(quantidade);
  }

  static deProduto(produto, quantidade) {
    return new ItemPedido({
      produtoId: produto.id,
      nome: produto.nome,
      precoUnitario: produto.calcularPrecoFinal(),
      quantidade
    });
  }

  calcularSubtotal() {
    return Math.round(this.precoUnitario * this.quantidade * 100) / 100;
  }

  paraJSON() {
    return {
      produtoId: this.produtoId,
      nome: this.nome,
      precoUnitario: this.precoUnitario,
      quantidade: this.quantidade,
      subtotal: this.calcularSubtotal()
    };
  }
}
