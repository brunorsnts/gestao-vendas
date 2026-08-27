import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export const PASTA_PUBLICA = join(raiz, 'public');
export const ARQUIVO_PRODUTOS = join(raiz, 'data', 'produtos.json');
export const ARQUIVO_PEDIDOS = join(raiz, 'data', 'pedidos.json');

export const PORTA = Number(process.env.PORT) || 3000;
export const URL_VIACEP = 'https://viacep.com.br/ws';
