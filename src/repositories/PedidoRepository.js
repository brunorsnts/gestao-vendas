import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { ARQUIVO_PEDIDOS } from '../config.js';
import { Pedido } from '../models/Pedido.js';
import { NaoEncontradoError } from '../erros.js';

// Guarda os pedidos em data/pedidos.json.
export class PedidoRepository {
  constructor(caminho = ARQUIVO_PEDIDOS) {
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
    return lista.map((dados) => new Pedido(dados));
  }

  async buscarPorId(id) {
    const pedidos = await this.listar();
    return pedidos.find((p) => p.id === Number(id)) ?? null;
  }

  async inserir(pedido) {
    const lista = await this.#ler();
    const maiorId = lista.reduce((maior, item) => Math.max(maior, item.id), 0);
    pedido.id = maiorId + 1;
    lista.push(pedido.paraJSON());
    await this.#gravar(lista);
    return pedido;
  }

  async atualizar(id, pedido) {
    const lista = await this.#ler();
    const indice = lista.findIndex((item) => item.id === Number(id));
    if (indice === -1) throw new NaoEncontradoError(`Pedido ${id} não encontrado.`);

    lista[indice] = pedido.paraJSON();
    await this.#gravar(lista);
    return pedido;
  }

  async limpar() {
    await this.#gravar([]);
  }
}
