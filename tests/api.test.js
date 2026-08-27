import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { criarApp } from '../src/app.js';
import { ProdutoRepository } from '../src/repositories/ProdutoRepository.js';
import { PedidoRepository } from '../src/repositories/PedidoRepository.js';
import { ProdutoService } from '../src/services/produtoService.js';
import { PedidoService } from '../src/services/pedidoService.js';

// Sobe o servidor numa porta livre e usa arquivos temporários em vez de data/.
async function subirServidor(t) {
  const pasta = await mkdtemp(join(tmpdir(), 'gestao-api-'));

  const produtoService = new ProdutoService(new ProdutoRepository(join(pasta, 'produtos.json')));
  const pedidoService = new PedidoService(new PedidoRepository(join(pasta, 'pedidos.json')), produtoService);

  const servidor = criarApp({ produtoService, pedidoService }).listen(0);
  await new Promise((resolver) => servidor.on('listening', resolver));

  t.after(async () => {
    servidor.close();
    await rm(pasta, { recursive: true, force: true });
  });

  const base = `http://127.0.0.1:${servidor.address().port}`;

  return async function chamar(caminho, opcoes = {}) {
    const resposta = await fetch(`${base}${caminho}`, {
      headers: { 'Content-Type': 'application/json' },
      ...opcoes
    });
    return { status: resposta.status, corpo: resposta.status === 204 ? null : await resposta.json() };
  };
}

test('GET /api/saude responde ok', async (t) => {
  const chamar = await subirServidor(t);
  const { status, corpo } = await chamar('/api/saude');

  assert.equal(status, 200);
  assert.equal(corpo.ok, true);
});

test('cadastra, lista, atualiza e exclui um produto', async (t) => {
  const chamar = await subirServidor(t);

  const criado = await chamar('/api/produtos', {
    method: 'POST',
    body: JSON.stringify({
      tipo: 'produto', nome: 'Café Torrado 500g', preco: 18.9, categoria: 'Bebidas', estoque: 10
    })
  });
  assert.equal(criado.status, 201);
  assert.equal(criado.corpo.id, 1);

  const listados = await chamar('/api/produtos');
  assert.equal(listados.corpo.length, 1);

  const atualizado = await chamar('/api/produtos/1', {
    method: 'PUT',
    body: JSON.stringify({ desconto: 50 })
  });
  assert.equal(atualizado.corpo.precoFinal, 9.45);
  assert.equal(atualizado.corpo.nome, 'Café Torrado 500g');

  const removido = await chamar('/api/produtos/1', { method: 'DELETE' });
  assert.equal(removido.status, 204);
  assert.equal((await chamar('/api/produtos')).corpo.length, 0);
});

test('produto com preço inválido devolve 400', async (t) => {
  const chamar = await subirServidor(t);

  const { status, corpo } = await chamar('/api/produtos', {
    method: 'POST',
    body: JSON.stringify({ tipo: 'produto', nome: 'Teste', preco: -5, categoria: 'Alimentos' })
  });

  assert.equal(status, 400);
  assert.match(corpo.erro, /maior que zero/);
});

test('produto inexistente devolve 404', async (t) => {
  const chamar = await subirServidor(t);
  assert.equal((await chamar('/api/produtos/999')).status, 404);
});

test('CEP inválido é barrado antes de chamar a ViaCEP', async (t) => {
  const chamar = await subirServidor(t);
  const { status, corpo } = await chamar('/api/cep/123');

  assert.equal(status, 400);
  assert.match(corpo.erro, /8 dígitos/);
});

test('relatório de média de preços', async (t) => {
  const chamar = await subirServidor(t);

  for (const preco of [10, 20, 30]) {
    await chamar('/api/produtos', {
      method: 'POST',
      body: JSON.stringify({ tipo: 'produto', nome: `Produto ${preco}`, preco, categoria: 'Outros', estoque: 5 })
    });
  }

  const { corpo } = await chamar('/api/relatorios/media-precos');
  assert.equal(corpo.quantidade, 3);
  assert.equal(corpo.media, 20);
});

test('dashboard responde mesmo sem vendas', async (t) => {
  const chamar = await subirServidor(t);
  const { status, corpo } = await chamar('/api/relatorios/dashboard');

  assert.equal(status, 200);
  assert.equal(corpo.totalPedidos, 0);
  assert.equal(corpo.produtoMaisVendido, null);
});
