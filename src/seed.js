import { access } from 'node:fs/promises';
import { ProdutoRepository } from './repositories/ProdutoRepository.js';
import { PedidoRepository } from './repositories/PedidoRepository.js';
import { criarProduto } from './models/criarProduto.js';
import { ARQUIVO_PRODUTOS } from './config.js';

// Data no formato AAAA-MM-DD daqui a N dias.
function emDias(dias) {
  const data = new Date();
  data.setDate(data.getDate() + dias);
  return data.toISOString().slice(0, 10);
}

const CATALOGO_INICIAL = [
  { tipo: 'perecivel', nome: 'Arroz 5kg', preco: 28.9, categoria: 'Alimentos', estoque: 40, validade: emDias(300) },
  { tipo: 'perecivel', nome: 'Feijão 1kg', preco: 9.8, categoria: 'Alimentos', estoque: 60, validade: emDias(180) },
  { tipo: 'perecivel', nome: 'Óleo de Soja 900ml', preco: 8.5, categoria: 'Alimentos', estoque: 35, validade: emDias(5) },
  { tipo: 'perecivel', nome: 'Café Torrado 500g', preco: 18.9, categoria: 'Bebidas', estoque: 25, validade: emDias(90) },
  { tipo: 'perecivel', nome: 'Suco de Laranja 1L', preco: 7.2, categoria: 'Bebidas', estoque: 50, validade: emDias(2) },
  { tipo: 'produto', nome: 'Detergente 500ml', preco: 2.6, categoria: 'Limpeza', estoque: 120 },
  { tipo: 'produto', nome: 'Sabão em Pó 1kg', preco: 15.4, categoria: 'Limpeza', estoque: 45, desconto: 10 },
  { tipo: 'produto', nome: 'Shampoo 350ml', preco: 14.9, categoria: 'Higiene', estoque: 30 },
  {
    tipo: 'digital',
    nome: 'E-book Gestão de Estoque',
    preco: 39.9,
    desconto: 15,
    urlDownload: 'https://exemplo.com/ebook-gestao-estoque.pdf',
    taxaPlataforma: 8
  },
  {
    tipo: 'digital',
    nome: 'Planilha de Precificação',
    preco: 24.9,
    urlDownload: 'https://exemplo.com/planilha-precificacao.xlsx',
    taxaPlataforma: 8
  }
];

// Cria os arquivos de dados na primeira execução. Com --forcar, refaz tudo.
export async function carregarDadosIniciais(forcar = false) {
  const produtoRepo = new ProdutoRepository();
  const pedidoRepo = new PedidoRepository();

  let existe = true;
  try {
    await access(ARQUIVO_PRODUTOS);
  } catch {
    existe = false;
  }

  if (forcar || !existe) {
    await produtoRepo.salvarTodos(CATALOGO_INICIAL.map((dados) => criarProduto(dados)));
    await pedidoRepo.limpar();
    console.log('Dados de exemplo carregados.');
  }
}

if (process.argv[1]?.endsWith('seed.js')) {
  carregarDadosIniciais(process.argv.includes('--forcar'));
}
