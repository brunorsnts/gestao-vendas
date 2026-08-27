import { api } from './api.js';
import * as carrinho from './carrinho.js';
import { aplicarMascaraCep, avisar, blocoVazio, formatarMoeda, mostrarResultado } from './formatadores.js';
import { carregarCatalogo } from './catalogo.js';
import { carregarPedidos } from './pedidos.js';
import { carregarDashboard } from './dashboard.js';

export function iniciarCarrinho() {
  aplicarMascaraCep(document.getElementById('cep'));
  document.getElementById('btn-buscar-cep').addEventListener('click', buscarCep);
  document.getElementById('desconto-pedido').addEventListener('input', renderizarCarrinho);
  document.getElementById('form-pedido').addEventListener('submit', finalizarPedido);
  renderizarCarrinho();
}

export function renderizarCarrinho() {
  const container = document.getElementById('itens-carrinho');
  const totais = document.getElementById('totais-carrinho');

  document.getElementById('contador-carrinho').textContent = String(carrinho.quantidadeTotal());

  if (carrinho.estaVazio()) {
    container.replaceChildren(blocoVazio('Seu carrinho está vazio.'));
    totais.replaceChildren();
    return;
  }

  container.replaceChildren(...carrinho.listarItens().map(montarLinha));

  const desconto = Number(document.getElementById('desconto-pedido').value) || 0;
  const subtotal = carrinho.calcularSubtotal();
  const total = carrinho.calcularTotal(desconto);

  totais.replaceChildren(
    linhaTotal('Subtotal', formatarMoeda(subtotal)),
    linhaTotal(`Desconto (${desconto}%)`, formatarMoeda(subtotal - total)),
    linhaTotal('Total', formatarMoeda(total), true)
  );
}

function montarLinha({ produto, quantidade }) {
  const linha = document.createElement('div');
  linha.className = 'linha';

  const info = document.createElement('div');
  info.className = 'linha__info';

  const titulo = document.createElement('div');
  titulo.className = 'linha__titulo';
  titulo.textContent = produto.nome;

  const sub = document.createElement('div');
  sub.className = 'linha__sub';
  sub.textContent = `${formatarMoeda(produto.precoFinal)} cada | subtotal ${formatarMoeda(produto.precoFinal * quantidade)}`;

  info.append(titulo, sub);

  const campoQtd = document.createElement('input');
  campoQtd.type = 'number';
  campoQtd.min = '1';
  campoQtd.value = String(quantidade);
  campoQtd.className = 'quantidade';
  campoQtd.setAttribute('aria-label', `Quantidade de ${produto.nome}`);
  campoQtd.addEventListener('change', () => {
    try {
      carrinho.alterarQuantidade(produto.id, Number(campoQtd.value));
    } catch (erro) {
      avisar(erro.message, 'erro');
    }
    renderizarCarrinho();
  });

  const remover = document.createElement('button');
  remover.type = 'button';
  remover.className = 'botao botao--pequeno botao--perigo';
  remover.textContent = 'Remover';
  remover.addEventListener('click', () => {
    carrinho.remover(produto.id);
    renderizarCarrinho();
  });

  const acoes = document.createElement('div');
  acoes.className = 'linha__acoes';
  acoes.append(campoQtd, remover);

  linha.append(info, acoes);
  return linha;
}

function linhaTotal(rotulo, valor, destaque = false) {
  const div = document.createElement('div');
  div.className = `totais__linha${destaque ? ' totais__linha--destaque' : ''}`;

  const esquerda = document.createElement('span');
  esquerda.textContent = rotulo;
  const direita = document.createElement('span');
  direita.textContent = valor;

  div.append(esquerda, direita);
  return div;
}

async function buscarCep() {
  const botao = document.getElementById('btn-buscar-cep');
  const saida = document.getElementById('resultado-cep');

  botao.disabled = true;
  botao.textContent = 'Buscando...';

  try {
    const endereco = await api.buscarCep(document.getElementById('cep').value);
    mostrarResultado(
      saida,
      `${endereco.logradouro}, ${endereco.bairro}`,
      'ok',
      [`${endereco.cidade}/${endereco.uf} | CEP ${endereco.cepFormatado}`]
    );
  } catch (erro) {
    mostrarResultado(saida, erro.message, 'erro');
  } finally {
    botao.disabled = false;
    botao.textContent = 'Buscar endereço';
  }
}

async function finalizarPedido(evento) {
  evento.preventDefault();

  const saida = document.getElementById('resultado-pedido');
  const botao = evento.target.querySelector('button[type="submit"]');

  if (carrinho.estaVazio()) {
    mostrarResultado(saida, 'Adicione ao menos um produto ao carrinho.', 'erro');
    return;
  }

  const dados = {
    cliente: document.getElementById('cliente').value,
    cep: document.getElementById('cep').value,
    numero: document.getElementById('numero').value,
    desconto: Number(document.getElementById('desconto-pedido').value) || 0,
    itens: carrinho.paraPedido()
  };

  botao.disabled = true;
  botao.textContent = 'Enviando...';

  try {
    const pedido = await api.criarPedido(dados);

    carrinho.limpar();
    evento.target.reset();
    document.getElementById('resultado-cep').hidden = true;
    renderizarCarrinho();

    mostrarResultado(saida, `Pedido #${pedido.id} confirmado: ${formatarMoeda(pedido.total)}.`, 'ok', [
      `Entrega em ${pedido.endereco.logradouro}, ${pedido.endereco.numero || 's/n'}`
    ]);
    avisar(`Pedido #${pedido.id} registrado.`);

    // O estoque mudou no servidor, então as outras telas precisam recarregar.
    await Promise.all([carregarCatalogo(), carregarPedidos(), carregarDashboard()]);
  } catch (erro) {
    mostrarResultado(saida, erro.message, 'erro');
  } finally {
    botao.disabled = false;
    botao.textContent = 'Finalizar pedido';
  }
}
