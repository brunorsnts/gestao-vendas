import { PedidoRepository } from '../repositories/PedidoRepository.js';
import { ProdutoService } from './produtoService.js';
import { Pedido } from '../models/Pedido.js';
import { buscarEnderecoPorCep } from './cepService.js';
import { NaoEncontradoError, ValidacaoError } from '../erros.js';
import { validarQuantidade } from '../utils/validadores.js';

export class PedidoService {
  constructor(repositorio = new PedidoRepository(), produtoService = new ProdutoService()) {
    this.repositorio = repositorio;
    this.produtoService = produtoService;
  }

  async listar({ status } = {}) {
    const pedidos = await this.repositorio.listar();
    return status ? pedidos.filter((p) => p.status === status.toLowerCase()) : pedidos;
  }

  async obter(id) {
    const pedido = await this.repositorio.buscarPorId(id);
    if (!pedido) throw new NaoEncontradoError(`Pedido ${id} não encontrado.`);
    return pedido;
  }

  // O parâmetro buscarCep tem um valor padrão só para os testes conseguirem
  // trocar a chamada da API externa por uma função de mentira.
  async criar(dados, buscarCep = buscarEnderecoPorCep) {
    if (!Array.isArray(dados?.itens) || dados.itens.length === 0) {
      throw new ValidacaoError('O pedido precisa de pelo menos um item.');
    }

    // As duas buscas não dependem uma da outra, então rodam ao mesmo tempo.
    const [produtos, endereco] = await Promise.all([
      this.produtoService.listar(),
      buscarCep(dados.cep)
    ]);

    const pedido = new Pedido({ cliente: dados.cliente, desconto: dados.desconto ?? 0 });
    pedido.definirEndereco({ ...endereco, numero: dados.numero });

    const baixas = [];
    for (const linha of dados.itens) {
      const quantidade = validarQuantidade(linha.quantidade ?? 1);
      const produto = produtos.find((p) => p.id === Number(linha.produtoId));
      if (!produto) throw new ValidacaoError(`Produto ${linha.produtoId} não existe no catálogo.`);

      pedido.adicionarItem(produto, quantidade);
      baixas.push({ produtoId: produto.id, quantidade });
    }

    pedido.confirmar();
    await this.produtoService.baixarEstoques(baixas);
    return this.repositorio.inserir(pedido);
  }

  async cancelar(id) {
    const pedido = await this.obter(id);
    if (pedido.status === 'cancelado') {
      throw new ValidacaoError(`O pedido ${id} já está cancelado.`);
    }
    pedido.status = 'cancelado';
    return this.repositorio.atualizar(id, pedido);
  }

  // Números do dashboard. Só entram os pedidos confirmados.
  async gerarResumo() {
    const pedidos = await this.listar({ status: 'confirmado' });
    const produtos = await this.produtoService.listar();

    const faturamento = pedidos.reduce((soma, p) => soma + p.calcularTotal(), 0);
    const itensVendidos = pedidos.reduce((soma, p) => soma + p.quantidadeDeItens, 0);

    const porProduto = {};
    const porCategoria = {};

    for (const pedido of pedidos) {
      for (const item of pedido.itens) {
        if (!porProduto[item.nome]) porProduto[item.nome] = { nome: item.nome, quantidade: 0, receita: 0 };
        porProduto[item.nome].quantidade += item.quantidade;
        porProduto[item.nome].receita += item.calcularSubtotal();

        const produto = produtos.find((p) => p.id === item.produtoId);
        const categoria = produto ? produto.categoria : 'Outros';
        if (!porCategoria[categoria]) porCategoria[categoria] = { categoria, quantidade: 0, receita: 0 };
        porCategoria[categoria].quantidade += item.quantidade;
        porCategoria[categoria].receita += item.calcularSubtotal();
      }
    }

    const ranking = Object.values(porProduto)
      .map((p) => ({ ...p, receita: arredondar(p.receita) }))
      .sort((a, b) => b.quantidade - a.quantidade);

    return {
      totalPedidos: pedidos.length,
      faturamento: arredondar(faturamento),
      ticketMedio: pedidos.length ? arredondar(faturamento / pedidos.length) : 0,
      itensVendidos,
      produtoMaisVendido: ranking[0] ?? null,
      rankingProdutos: ranking.slice(0, 5),
      porCategoria: Object.values(porCategoria)
        .map((c) => ({ ...c, receita: arredondar(c.receita) }))
        .sort((a, b) => b.receita - a.receita)
    };
  }
}

function arredondar(valor) {
  return Math.round(valor * 100) / 100;
}
