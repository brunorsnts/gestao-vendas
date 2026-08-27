import { api } from './api.js';
import { iniciarCatalogo, carregarCatalogo } from './catalogo.js';
import { iniciarCarrinho, renderizarCarrinho } from './carrinho-ui.js';
import { iniciarPedidos, carregarPedidos } from './pedidos.js';
import { iniciarAdmin, carregarProdutosAdmin } from './admin.js';
import { iniciarDashboard, carregarDashboard } from './dashboard.js';

// O que recarregar ao entrar em cada aba.
const AO_ABRIR = {
  catalogo: carregarCatalogo,
  pedidos: carregarPedidos,
  admin: carregarProdutosAdmin,
  dashboard: carregarDashboard
};

function configurarAbas() {
  const abas = document.querySelectorAll('.aba');

  for (const aba of abas) {
    aba.addEventListener('click', async () => {
      const alvo = aba.dataset.alvo;

      for (const outra of abas) outra.classList.toggle('aba--ativa', outra === aba);
      for (const painel of document.querySelectorAll('.painel')) {
        painel.classList.toggle('painel--ativo', painel.id === `painel-${alvo}`);
      }

      await AO_ABRIR[alvo]?.();
    });
  }
}

async function verificarApi() {
  const selo = document.getElementById('status-api');
  try {
    const saude = await api.saude();
    selo.textContent = `API online | v${saude.versao}`;
    selo.className = 'selo selo--ok';
  } catch {
    selo.textContent = 'API offline';
    selo.className = 'selo selo--falha';
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  configurarAbas();
  iniciarCatalogo(renderizarCarrinho);
  iniciarCarrinho();
  iniciarPedidos();
  iniciarAdmin();
  iniciarDashboard();

  await verificarApi();
  await carregarCatalogo();
});
