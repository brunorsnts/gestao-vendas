import { api } from './api.js';
import { avisar, blocoVazio, formatarData, formatarMoeda } from './formatadores.js';
import { carregarCatalogo } from './catalogo.js';

export function iniciarPedidos() {
  document.getElementById('btn-atualizar-pedidos').addEventListener('click', carregarPedidos);
}

export async function carregarPedidos() {
  const container = document.getElementById('lista-pedidos');

  let pedidos;
  try {
    pedidos = await api.listarPedidos();
  } catch (erro) {
    container.replaceChildren(blocoVazio(erro.message));
    return;
  }

  if (pedidos.length === 0) {
    container.replaceChildren(blocoVazio('Nenhum pedido registrado ainda.'));
    return;
  }

  container.replaceChildren(...pedidos.reverse().map(montarLinha));
}

function montarLinha(pedido) {
  const linha = document.createElement('div');
  linha.className = 'linha';

  const info = document.createElement('div');
  info.className = 'linha__info';

  const titulo = document.createElement('div');
  titulo.className = 'linha__titulo';
  titulo.textContent = `#${pedido.id} ${pedido.cliente} | ${formatarMoeda(pedido.total)}`;

  const sub = document.createElement('div');
  sub.className = 'linha__sub';
  sub.textContent = `${formatarData(pedido.criadoEm)} | ${pedido.itens.map((i) => `${i.quantidade}x ${i.nome}`).join(', ')}`;

  const entrega = document.createElement('div');
  entrega.className = 'linha__sub';
  entrega.textContent = pedido.endereco
    ? `${pedido.endereco.logradouro}, ${pedido.endereco.numero || 's/n'} | ${pedido.endereco.cidade}/${pedido.endereco.uf}`
    : 'Sem endereço';

  info.append(titulo, sub, entrega);

  const acoes = document.createElement('div');
  acoes.className = 'linha__acoes';

  const status = document.createElement('span');
  status.className = pedido.status === 'cancelado' ? 'tag' : 'tag tag--promo';
  status.textContent = pedido.status;
  acoes.appendChild(status);

  if (pedido.status !== 'cancelado') {
    const cancelar = document.createElement('button');
    cancelar.type = 'button';
    cancelar.className = 'botao botao--pequeno botao--perigo';
    cancelar.textContent = 'Cancelar';
    cancelar.addEventListener('click', async () => {
      cancelar.disabled = true;
      try {
        await api.cancelarPedido(pedido.id);
        avisar(`Pedido #${pedido.id} cancelado.`);
        await Promise.all([carregarPedidos(), carregarCatalogo()]);
      } catch (erro) {
        avisar(erro.message, 'erro');
        cancelar.disabled = false;
      }
    });
    acoes.appendChild(cancelar);
  }

  linha.append(info, acoes);
  return linha;
}
