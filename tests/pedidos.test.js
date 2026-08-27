import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { Pedido } from '../src/models/Pedido.js';
import { Produto } from '../src/models/Produto.js';
import { ProdutoRepository } from '../src/repositories/ProdutoRepository.js';
import { PedidoRepository } from '../src/repositories/PedidoRepository.js';
import { ProdutoService } from '../src/services/produtoService.js';
import { PedidoService } from '../src/services/pedidoService.js';
import { ValidacaoError } from '../src/erros.js';

// Endereço fixo para não depender da internet nos testes.
const ENDERECO = {
  cep: '01001000',
  logradouro: 'Praça da Sé',
  bairro: 'Sé',
  cidade: 'São Paulo',
  uf: 'SP'
};

const buscarCepFalso = async () => ENDERECO;

async function montarCenario(t) {
  const pasta = await mkdtemp(join(tmpdir(), 'gestao-vendas-'));
  t.after(() => rm(pasta, { recursive: true, force: true }));

  const produtoService = new ProdutoService(new ProdutoRepository(join(pasta, 'produtos.json')));
  const pedidoService = new PedidoService(new PedidoRepository(join(pasta, 'pedidos.json')), produtoService);

  const arroz = await produtoService.cadastrar({
    tipo: 'produto', nome: 'Arroz 5kg', preco: 20, categoria: 'Alimentos', estoque: 10
  });
  const ebook = await produtoService.cadastrar({
    tipo: 'digital', nome: 'E-book', preco: 50, urlDownload: 'https://ex.com/e.pdf'
  });

  return { pasta, produtoService, pedidoService, arroz, ebook };
}

test('pedido soma os itens e aplica o desconto', () => {
  const arroz = new Produto({ id: 1, nome: 'Arroz', preco: 20, categoria: 'Alimentos', estoque: 10 });
  const feijao = new Produto({ id: 2, nome: 'Feijão', preco: 10, categoria: 'Alimentos', estoque: 10 });

  const pedido = new Pedido({ cliente: 'Maria Souza', desconto: 10 });
  pedido.adicionarItem(arroz, 2);
  pedido.adicionarItem(feijao, 1);

  assert.equal(pedido.calcularSubtotal(), 50);
  assert.equal(pedido.calcularValorDoDesconto(), 5);
  assert.equal(pedido.calcularTotal(), 45);
});

test('adicionar o mesmo produto duas vezes soma a quantidade', () => {
  const arroz = new Produto({ id: 1, nome: 'Arroz', preco: 20, categoria: 'Alimentos', estoque: 10 });
  const pedido = new Pedido({ cliente: 'João Lima' });

  pedido.adicionarItem(arroz, 2);
  pedido.adicionarItem(arroz, 3);

  assert.equal(pedido.itens.length, 1);
  assert.equal(pedido.quantidadeDeItens, 5);
});

test('pedido não confirma sem itens nem sem endereço', () => {
  const produto = new Produto({ id: 1, nome: 'Arroz', preco: 20, categoria: 'Alimentos', estoque: 1 });
  const pedido = new Pedido({ cliente: 'Ana Costa' });

  assert.throws(() => pedido.confirmar(), ValidacaoError);

  pedido.adicionarItem(produto, 1);
  assert.throws(() => pedido.confirmar(), ValidacaoError);

  pedido.definirEndereco(ENDERECO);
  pedido.confirmar();
  assert.equal(pedido.status, 'confirmado');
});

test('criar pedido grava o arquivo e dá baixa no estoque', async (t) => {
  const { pedidoService, produtoService, arroz, ebook, pasta } = await montarCenario(t);

  const pedido = await pedidoService.criar(
    {
      cliente: 'Maria Souza',
      cep: '01001-000',
      numero: '100',
      desconto: 10,
      itens: [
        { produtoId: arroz.id, quantidade: 2 },
        { produtoId: ebook.id, quantidade: 1 }
      ]
    },
    buscarCepFalso
  );

  assert.equal(pedido.calcularSubtotal(), 90);
  assert.equal(pedido.calcularTotal(), 81);
  assert.equal(pedido.status, 'confirmado');

  const arquivo = JSON.parse(await readFile(join(pasta, 'pedidos.json'), 'utf-8'));
  assert.equal(arquivo.length, 1);
  assert.equal(arquivo[0].total, 81);

  const arrozAtualizado = await produtoService.obter(arroz.id);
  assert.equal(arrozAtualizado.estoque, 8);
});

test('pedido sem itens ou com quantidade acima do estoque é recusado', async (t) => {
  const { pedidoService, arroz } = await montarCenario(t);

  await assert.rejects(
    () => pedidoService.criar({ cliente: 'Ana Costa', cep: '01001000', itens: [] }, buscarCepFalso),
    ValidacaoError
  );

  await assert.rejects(
    () => pedidoService.criar(
      { cliente: 'Ana Costa', cep: '01001000', itens: [{ produtoId: arroz.id, quantidade: 50 }] },
      buscarCepFalso
    ),
    ValidacaoError
  );
});

test('cancelar tira o pedido do resumo de vendas', async (t) => {
  const { pedidoService, arroz } = await montarCenario(t);

  const pedido = await pedidoService.criar(
    { cliente: 'Maria Souza', cep: '01001000', itens: [{ produtoId: arroz.id, quantidade: 2 }] },
    buscarCepFalso
  );

  let resumo = await pedidoService.gerarResumo();
  assert.equal(resumo.totalPedidos, 1);
  assert.equal(resumo.faturamento, 40);
  assert.equal(resumo.produtoMaisVendido.nome, 'Arroz 5kg');

  await pedidoService.cancelar(pedido.id);

  resumo = await pedidoService.gerarResumo();
  assert.equal(resumo.totalPedidos, 0);
});
