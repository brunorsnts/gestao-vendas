import readline from 'node:readline/promises';
import { stdin, stdout } from 'node:process';

import { ProdutoService } from '../src/services/produtoService.js';
import { PedidoService } from '../src/services/pedidoService.js';
import { buscarEnderecoPorCep } from '../src/services/cepService.js';
import { carregarDadosIniciais } from '../src/seed.js';
import { CATEGORIAS } from '../src/utils/validadores.js';
import { ARQUIVO_PEDIDOS, ARQUIVO_PRODUTOS } from '../src/config.js';

const produtoService = new ProdutoService();
const pedidoService = new PedidoService(undefined, produtoService);
const terminal = readline.createInterface({ input: stdin, output: stdout });

function moeda(valor) {
  return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

async function perguntar(rotulo, padrao = '') {
  const sufixo = padrao ? ` [${padrao}]` : '';
  const resposta = (await terminal.question(`${rotulo}${sufixo}: `)).trim();
  return resposta || padrao;
}

async function cadastrarProduto() {
  console.log('\n=== CADASTRAR PRODUTO ===');
  console.log('Tipos: produto, perecivel, digital');

  const tipo = (await perguntar('Tipo', 'produto')).toLowerCase();
  const dados = {
    tipo,
    nome: await perguntar('Nome'),
    preco: await perguntar('Preço (ex: 19,90)'),
    desconto: await perguntar('Desconto em %', '0')
  };

  if (tipo === 'digital') {
    dados.urlDownload = await perguntar('URL de download');
    dados.taxaPlataforma = await perguntar('Taxa da plataforma em %', '8');
  } else {
    console.log(`Categorias: ${CATEGORIAS.filter((c) => c !== 'Digital').join(', ')}`);
    dados.categoria = await perguntar('Categoria', 'Outros');
    dados.estoque = await perguntar('Estoque', '0');
    if (tipo === 'perecivel') dados.validade = await perguntar('Validade (AAAA-MM-DD)');
  }

  const produto = await produtoService.cadastrar(dados);
  console.log(`\nProduto cadastrado com o id ${produto.id}.`);
  console.log(produto.descrever());
  console.log(`Salvo em ${ARQUIVO_PRODUTOS}`);
}

async function listarProdutos() {
  console.log('\n=== PRODUTOS CADASTRADOS ===');
  const produtos = await produtoService.listar();

  if (produtos.length === 0) {
    console.log('Nenhum produto cadastrado.');
    return;
  }

  // descrever() é sobrescrito em cada subclasse, então cada linha sai diferente
  for (const produto of produtos) {
    console.log(`#${String(produto.id).padStart(2, '0')} ${produto.descrever()}`);
  }
  console.log(`\nTotal: ${produtos.length} produto(s).`);
}

async function mostrarMedia() {
  console.log('\n=== MÉDIA DE PREÇOS ===');
  const media = await produtoService.calcularMediaDePrecos();

  if (media.quantidade === 0) {
    console.log('Não há produtos cadastrados.');
    return;
  }

  console.log(`Produtos: ${media.quantidade}`);
  console.log(`Soma:     ${moeda(media.soma)}`);
  console.log(`Média:    ${moeda(media.media)}`);
  console.log(`Menor:    ${moeda(media.menor)}`);
  console.log(`Maior:    ${moeda(media.maior)}`);

  console.log('\nPor categoria:');
  for (const linha of await produtoService.mediaPorCategoria()) {
    console.log(`  ${linha.categoria.padEnd(12)} ${linha.quantidade} item(ns)  ${moeda(linha.media)}`);
  }
}

async function registrarPedido() {
  console.log('\n=== NOVO PEDIDO ===');
  const produtos = await produtoService.listar();

  if (produtos.length === 0) {
    console.log('Cadastre um produto antes de criar um pedido.');
    return;
  }

  for (const produto of produtos) {
    console.log(`#${String(produto.id).padStart(2, '0')} ${produto.descrever()}`);
  }

  const cliente = await perguntar('\nNome do cliente');
  const cep = await perguntar('CEP de entrega');

  console.log('Consultando o CEP...');
  const endereco = await buscarEnderecoPorCep(cep);
  console.log(`${endereco.logradouro}, ${endereco.bairro}, ${endereco.cidade}/${endereco.uf}`);

  const numero = await perguntar('Número');

  const itens = [];
  while (true) {
    const id = await perguntar('\nId do produto (ENTER para fechar)');
    if (!id) break;
    const quantidade = await perguntar('Quantidade', '1');
    itens.push({ produtoId: Number(id), quantidade: Number(quantidade) });
  }

  if (itens.length === 0) {
    console.log('Pedido cancelado, nenhum item informado.');
    return;
  }

  const desconto = await perguntar('Desconto geral em %', '0');
  const pedido = await pedidoService.criar({ cliente, cep, numero, desconto, itens });

  console.log(`\nPedido #${pedido.id} salvo em ${ARQUIVO_PEDIDOS}`);
  for (const item of pedido.itens) {
    console.log(`  ${item.quantidade}x ${item.nome} = ${moeda(item.calcularSubtotal())}`);
  }
  console.log(`  Subtotal: ${moeda(pedido.calcularSubtotal())}`);
  console.log(`  Desconto: ${pedido.desconto}%`);
  console.log(`  Total:    ${moeda(pedido.calcularTotal())}`);
}

async function listarPedidos() {
  console.log('\n=== PEDIDOS SALVOS ===');
  const pedidos = await pedidoService.listar();

  if (pedidos.length === 0) {
    console.log('Nenhum pedido registrado.');
    return;
  }

  for (const pedido of pedidos) {
    const data = new Date(pedido.criadoEm).toLocaleString('pt-BR');
    console.log(
      `#${String(pedido.id).padStart(3, '0')} ${data} | ${pedido.cliente.padEnd(20)} | ` +
        `${pedido.quantidadeDeItens} item(ns) | ${moeda(pedido.calcularTotal())} | ${pedido.status}`
    );
  }
}

async function mostrarResumo() {
  console.log('\n=== RESUMO DE VENDAS ===');
  const resumo = await pedidoService.gerarResumo();

  console.log(`Pedidos confirmados: ${resumo.totalPedidos}`);
  console.log(`Faturamento:         ${moeda(resumo.faturamento)}`);
  console.log(`Ticket médio:        ${moeda(resumo.ticketMedio)}`);
  console.log(`Itens vendidos:      ${resumo.itensVendidos}`);

  if (resumo.produtoMaisVendido) {
    console.log(`Mais vendido:        ${resumo.produtoMaisVendido.nome}`);
  }
}

const OPCOES = {
  1: ['Cadastrar novo produto', cadastrarProduto],
  2: ['Listar produtos cadastrados', listarProdutos],
  3: ['Calcular média de preços', mostrarMedia],
  4: ['Registrar pedido', registrarPedido],
  5: ['Listar pedidos salvos', listarPedidos],
  6: ['Resumo de vendas', mostrarResumo]
};

async function principal() {
  await carregarDadosIniciais();

  while (true) {
    console.log('\n=========================================');
    console.log('  SISTEMA DE GESTÃO DE VENDAS');
    console.log('=========================================');
    for (const [tecla, [rotulo]] of Object.entries(OPCOES)) {
      console.log(`  ${tecla}. ${rotulo}`);
    }
    console.log('  0. Sair');

    const escolha = await perguntar('\nEscolha uma opção');
    if (escolha === '0') break;

    const opcao = OPCOES[escolha];
    if (!opcao) {
      console.log('Opção inválida.');
      continue;
    }

    try {
      await opcao[1]();
    } catch (erro) {
      console.log(`\nNão foi possível concluir: ${erro.message}`);
    }
  }

  terminal.close();
}

principal().catch((erro) => {
  console.log(`Erro: ${erro.message}`);
  terminal.close();
});
