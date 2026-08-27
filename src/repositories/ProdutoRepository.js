import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { ARQUIVO_PRODUTOS } from '../config.js';
import { criarProduto } from '../models/criarProduto.js';
import { NaoEncontradoError } from '../erros.js';

// Guarda os produtos em data/produtos.json usando fs/promises.
export class ProdutoRepository {
  constructor(caminho = ARQUIVO_PRODUTOS) {
    this.caminho = caminho;
  }

  async #ler() {
    try {
      return JSON.parse(await readFile(this.caminho, 'utf-8'));
    } catch (erro) {
      if (erro.code === 'ENOENT') return [];
      throw erro;
    }
  }

  async #gravar(lista) {
    await mkdir(dirname(this.caminho), { recursive: true });
    await writeFile(this.caminho, JSON.stringify(lista, null, 2), 'utf-8');
  }

  async listar() {
    const lista = await this.#ler();
    return lista.map((dados) => criarProduto(dados));
  }

  async buscarPorId(id) {
    const produtos = await this.listar();
    return produtos.find((p) => p.id === Number(id)) ?? null;
  }

  async inserir(produto) {
    const lista = await this.#ler();
    const maiorId = lista.reduce((maior, item) => Math.max(maior, item.id), 0);
    produto.id = maiorId + 1;
    lista.push(produto.paraJSON());
    await this.#gravar(lista);
    return produto;
  }

  async atualizar(id, produto) {
    const lista = await this.#ler();
    const indice = lista.findIndex((item) => item.id === Number(id));
    if (indice === -1) throw new NaoEncontradoError(`Produto ${id} não encontrado.`);

    produto.id = Number(id);
    lista[indice] = produto.paraJSON();
    await this.#gravar(lista);
    return produto;
  }

  async remover(id) {
    const lista = await this.#ler();
    const restantes = lista.filter((item) => item.id !== Number(id));
    if (restantes.length === lista.length) {
      throw new NaoEncontradoError(`Produto ${id} não encontrado.`);
    }
    await this.#gravar(restantes);
  }

  async salvarTodos(produtos) {
    const lista = produtos.map((produto, indice) => {
      if (!produto.id) produto.id = indice + 1;
      return produto.paraJSON();
    });
    await this.#gravar(lista);
  }
}
