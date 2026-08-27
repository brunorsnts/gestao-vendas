import { ValidacaoError } from '../erros.js';

export const CATEGORIAS = ['Alimentos', 'Bebidas', 'Limpeza', 'Higiene', 'Digital', 'Outros'];

// Aceita tanto 19.90 quanto "19,90"
function paraNumero(valor) {
  if (typeof valor === 'number') return valor;
  if (typeof valor === 'string') return Number(valor.trim().replace(',', '.'));
  return NaN;
}

function arredondar(valor) {
  return Math.round(valor * 100) / 100;
}

export function validarTexto(valor, campo, min = 2, max = 120) {
  const texto = typeof valor === 'string' ? valor.trim() : '';
  if (texto.length < min || texto.length > max) {
    throw new ValidacaoError(`O campo ${campo} deve ter entre ${min} e ${max} caracteres.`);
  }
  return texto;
}

export function validarPreco(valor, campo = 'preço') {
  const numero = paraNumero(valor);
  if (!Number.isFinite(numero)) throw new ValidacaoError(`O ${campo} deve ser um número.`);
  if (numero <= 0) throw new ValidacaoError(`O ${campo} deve ser maior que zero.`);
  return arredondar(numero);
}

export function validarQuantidade(valor, campo = 'quantidade') {
  const numero = paraNumero(valor);
  if (!Number.isInteger(numero)) throw new ValidacaoError(`A ${campo} deve ser um número inteiro.`);
  if (numero < 1) throw new ValidacaoError(`A ${campo} deve ser pelo menos 1.`);
  return numero;
}

export function validarEstoque(valor) {
  const numero = paraNumero(valor);
  if (!Number.isInteger(numero) || numero < 0) {
    throw new ValidacaoError('O estoque deve ser um número inteiro maior ou igual a zero.');
  }
  return numero;
}

export function validarPercentual(valor, campo = 'desconto') {
  const numero = paraNumero(valor);
  if (!Number.isFinite(numero)) throw new ValidacaoError(`O ${campo} deve ser um número.`);
  if (numero < 0 || numero > 100) throw new ValidacaoError(`O ${campo} deve ficar entre 0 e 100.`);
  return arredondar(numero);
}

// Devolve o CEP só com os 8 dígitos. Recusa sequências como 00000000.
export function validarCep(valor) {
  const digitos = String(valor ?? '').replace(/\D/g, '');
  if (digitos.length !== 8) throw new ValidacaoError('O CEP deve ter 8 dígitos.');
  if (/^(\d)\1{7}$/.test(digitos)) throw new ValidacaoError('O CEP informado é inválido.');
  return digitos;
}

export function validarCategoria(valor) {
  const texto = validarTexto(valor, 'categoria', 2, 40);
  const categoria = CATEGORIAS.find((c) => c.toLowerCase() === texto.toLowerCase());
  if (!categoria) {
    throw new ValidacaoError(`A categoria deve ser uma destas: ${CATEGORIAS.join(', ')}.`);
  }
  return categoria;
}

export function validarData(valor) {
  const texto = String(valor ?? '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) {
    throw new ValidacaoError('A validade deve estar no formato AAAA-MM-DD.');
  }
  if (Number.isNaN(new Date(`${texto}T00:00:00`).getTime())) {
    throw new ValidacaoError('A validade informada não existe no calendário.');
  }
  return texto;
}
