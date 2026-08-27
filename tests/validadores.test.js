import test from 'node:test';
import assert from 'node:assert/strict';

import {
  validarCategoria,
  validarCep,
  validarData,
  validarEstoque,
  validarPercentual,
  validarPreco,
  validarQuantidade
} from '../src/utils/validadores.js';
import { ValidacaoError } from '../src/erros.js';

test('validarPreco aceita número e string com vírgula', () => {
  assert.equal(validarPreco(19.9), 19.9);
  assert.equal(validarPreco('19,90'), 19.9);
});

test('validarPreco rejeita zero, negativo e texto', () => {
  assert.throws(() => validarPreco(0), ValidacaoError);
  assert.throws(() => validarPreco(-5), ValidacaoError);
  assert.throws(() => validarPreco('abc'), ValidacaoError);
});

test('validarQuantidade só aceita inteiro maior que zero', () => {
  assert.equal(validarQuantidade(3), 3);
  assert.throws(() => validarQuantidade(0), ValidacaoError);
  assert.throws(() => validarQuantidade(2.5), ValidacaoError);
});

test('validarEstoque aceita zero mas não aceita negativo', () => {
  assert.equal(validarEstoque(0), 0);
  assert.throws(() => validarEstoque(-1), ValidacaoError);
});

test('validarPercentual limita entre 0 e 100', () => {
  assert.equal(validarPercentual(12.5), 12.5);
  assert.throws(() => validarPercentual(101), ValidacaoError);
});

test('validarCep tira a máscara e devolve 8 dígitos', () => {
  assert.equal(validarCep('01001-000'), '01001000');
});

test('validarCep rejeita tamanho errado e sequência repetida', () => {
  assert.throws(() => validarCep('123'), ValidacaoError);
  assert.throws(() => validarCep('00000000'), ValidacaoError);
});

test('validarCategoria corrige a caixa das letras', () => {
  assert.equal(validarCategoria('alimentos'), 'Alimentos');
  assert.throws(() => validarCategoria('Eletrônicos'), ValidacaoError);
});

test('validarData exige o formato AAAA-MM-DD', () => {
  assert.equal(validarData('2026-12-31'), '2026-12-31');
  assert.throws(() => validarData('31/12/2026'), ValidacaoError);
});
