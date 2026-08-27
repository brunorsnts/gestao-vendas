import { Produto } from './Produto.js';
import { ProdutoPerecivel } from './ProdutoPerecivel.js';
import { ProdutoDigital } from './ProdutoDigital.js';
import { ValidacaoError } from '../erros.js';

// Monta a classe certa a partir do campo "tipo" que vem do JSON ou do formulário.
export function criarProduto(dados = {}) {
  const tipo = String(dados.tipo ?? 'produto').toLowerCase();

  if (tipo === 'produto') return new Produto(dados);
  if (tipo === 'perecivel') return new ProdutoPerecivel(dados);
  if (tipo === 'digital') return new ProdutoDigital(dados);

  throw new ValidacaoError(`Tipo de produto inválido: ${dados.tipo}. Use produto, perecivel ou digital.`);
}
