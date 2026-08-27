import test from 'node:test';
import assert from 'node:assert/strict';

import { Produto } from '../src/models/Produto.js';
import { ProdutoPerecivel } from '../src/models/ProdutoPerecivel.js';
import { ProdutoDigital } from '../src/models/ProdutoDigital.js';
import { criarProduto } from '../src/models/criarProduto.js';
import { ValidacaoError } from '../src/erros.js';

function emDias(dias) {
  const data = new Date();
  data.setDate(data.getDate() + dias);
  return data.toISOString().slice(0, 10);
}

test('as subclasses herdam de Produto', () => {
  const perecivel = new ProdutoPerecivel({
    nome: 'Leite 1L',
    preco: 5,
    categoria: 'Bebidas',
    estoque: 10,
    validade: emDias(60)
  });
  assert.ok(perecivel instanceof Produto);
});

test('os setters validam os dados antes de gravar', () => {
  const produto = new Produto({ nome: 'Arroz', preco: 20, categoria: 'Alimentos', estoque: 5 });
  assert.throws(() => { produto.preco = -1; }, ValidacaoError);
  assert.equal(produto.preco, 20);
});

test('calcularPrecoFinal muda em cada subclasse', () => {
  const comum = new Produto({ nome: 'Sabão', preco: 100, categoria: 'Limpeza', desconto: 10 });
  const longe = new ProdutoPerecivel({ nome: 'Iogurte', preco: 100, categoria: 'Alimentos', validade: emDias(120) });
  const perto = new ProdutoPerecivel({ nome: 'Pão', preco: 100, categoria: 'Alimentos', validade: emDias(2) });
  const digital = new ProdutoDigital({ nome: 'E-book', preco: 100, urlDownload: 'https://ex.com/a.pdf', taxaPlataforma: 10 });

  assert.equal(comum.calcularPrecoFinal(), 90);
  assert.equal(longe.calcularPrecoFinal(), 100);
  assert.equal(perto.calcularPrecoFinal(), 70);
  assert.equal(digital.calcularPrecoFinal(), 110);
});

test('descrever() sai diferente em cada tipo de produto', () => {
  const fisico = new Produto({ nome: 'Sabão', preco: 10, categoria: 'Limpeza', estoque: 3 });
  const digital = new ProdutoDigital({ nome: 'Curso', preco: 50, urlDownload: 'https://ex.com/c' });

  assert.match(fisico.descrever(), /\[Limpeza\]/);
  assert.match(digital.descrever(), /\[Digital\]/);
});

test('produto digital não controla estoque', () => {
  const fisico = new Produto({ nome: 'Shampoo', preco: 10, categoria: 'Higiene', estoque: 2 });
  const digital = new ProdutoDigital({ nome: 'Planilha', preco: 10, urlDownload: 'https://ex.com/p' });

  assert.equal(fisico.temEstoquePara(3), false);
  assert.equal(digital.temEstoquePara(999), true);
});

test('perecível vencido não pode ser vendido', () => {
  const vencido = new ProdutoPerecivel({
    nome: 'Queijo',
    preco: 30,
    categoria: 'Alimentos',
    estoque: 5,
    validade: emDias(-1)
  });

  assert.equal(vencido.vencido, true);
  assert.equal(vencido.temEstoquePara(1), false);
});

test('baixarEstoque desconta e recusa quantidade maior que o estoque', () => {
  const produto = new Produto({ nome: 'Arroz', preco: 20, categoria: 'Alimentos', estoque: 5 });
  produto.baixarEstoque(2);
  assert.equal(produto.estoque, 3);
  assert.throws(() => produto.baixarEstoque(10), ValidacaoError);
});

test('criarProduto monta a classe certa pelo tipo', () => {
  assert.ok(criarProduto({ tipo: 'produto', nome: 'Item A', preco: 1, categoria: 'Outros' }) instanceof Produto);
  assert.ok(
    criarProduto({ tipo: 'perecivel', nome: 'Item B', preco: 1, categoria: 'Outros', validade: emDias(10) })
      instanceof ProdutoPerecivel
  );
  assert.ok(
    criarProduto({ tipo: 'digital', nome: 'Item C', preco: 1, urlDownload: 'https://ex.com/c' })
      instanceof ProdutoDigital
  );
  assert.throws(() => criarProduto({ tipo: 'errado', nome: 'Item D', preco: 1 }), ValidacaoError);
});
