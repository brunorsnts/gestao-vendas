import { ProdutoRepository } from '../repositories/ProdutoRepository.js';
import { criarProduto } from '../models/criarProduto.js';
import { NaoEncontradoError, ValidacaoError } from '../erros.js';

export class ProdutoService {
  constructor(repositorio = new ProdutoRepository()) {
    this.repositorio = repositorio;
  }

  async listar({ categoria, termo, tipo } = {}) {
    let produtos = await this.repositorio.listar();

    if (categoria) {
      produtos = produtos.filter((p) => p.categoria.toLowerCase() === categoria.toLowerCase());
    }
    if (tipo) {
      produtos = produtos.filter((p) => p.tipo === tipo.toLowerCase());
    }
    if (termo) {
      produtos = produtos.filter((p) => p.nome.toLowerCase().includes(termo.toLowerCase()));
    }
    return produtos;
  }

  async obter(id) {
    const produto = await this.repositorio.buscarPorId(id);
    if (!produto) throw new NaoEncontradoError(`Produto ${id} não encontrado.`);
    return produto;
  }

  async cadastrar(dados) {
    const produto = criarProduto({ ...dados, id: null });
    await this.#conferirNome(produto.nome);
    return this.repositorio.inserir(produto);
  }

  // Os campos que não vierem no corpo da requisição continuam como estavam.
  async atualizar(id, dados) {
    const atual = await this.obter(id);
    const produto = criarProduto({ ...atual.paraJSON(), ...dados, id: Number(id) });
    await this.#conferirNome(produto.nome, Number(id));
    return this.repositorio.atualizar(id, produto);
  }

  async remover(id) {
    await this.obter(id);
    await this.repositorio.remover(id);
  }

  async calcularMediaDePrecos(filtros = {}) {
    const produtos = await this.listar(filtros);
    if (produtos.length === 0) {
      return { quantidade: 0, soma: 0, media: 0, menor: 0, maior: 0 };
    }

    const precos = produtos.map((p) => p.calcularPrecoFinal());
    const soma = precos.reduce((total, preco) => total + preco, 0);

    return {
      quantidade: produtos.length,
      soma: arredondar(soma),
      media: arredondar(soma / produtos.length),
      menor: Math.min(...precos),
      maior: Math.max(...precos)
    };
  }

  async mediaPorCategoria() {
    const produtos = await this.listar();
    const grupos = {};

    for (const produto of produtos) {
      if (!grupos[produto.categoria]) grupos[produto.categoria] = [];
      grupos[produto.categoria].push(produto.calcularPrecoFinal());
    }

    return Object.entries(grupos)
      .map(([categoria, precos]) => ({
        categoria,
        quantidade: precos.length,
        media: arredondar(precos.reduce((total, preco) => total + preco, 0) / precos.length)
      }))
      .sort((a, b) => b.media - a.media);
  }

  async baixarEstoques(itens) {
    for (const { produtoId, quantidade } of itens) {
      const produto = await this.obter(produtoId);
      if (produto.tipo === 'digital') continue;
      produto.baixarEstoque(quantidade);
      await this.repositorio.atualizar(produto.id, produto);
    }
  }

  async #conferirNome(nome, idAtual = null) {
    const produtos = await this.repositorio.listar();
    const repetido = produtos.some(
      (p) => p.nome.toLowerCase() === nome.toLowerCase() && p.id !== idAtual
    );
    if (repetido) throw new ValidacaoError(`Já existe um produto chamado ${nome}.`);
  }
}

function arredondar(valor) {
  return Math.round(valor * 100) / 100;
}
