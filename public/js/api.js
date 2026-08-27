// Todas as chamadas ao back-end passam por aqui.
const BASE = '/api';

async function requisitar(caminho, opcoes = {}) {
  let resposta;
  try {
    resposta = await fetch(`${BASE}${caminho}`, {
      headers: { 'Content-Type': 'application/json' },
      ...opcoes
    });
  } catch {
    throw new Error('Não foi possível falar com o servidor. Ele está rodando?');
  }

  if (resposta.status === 204) return null;

  const corpo = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new Error(corpo.erro ?? 'Erro inesperado na API.');
  return corpo;
}

export const api = {
  saude: () => requisitar('/saude'),

  listarProdutos: (filtros = {}) => {
    const query = new URLSearchParams(
      Object.entries(filtros).filter(([, valor]) => valor)
    ).toString();
    return requisitar(`/produtos${query ? `?${query}` : ''}`);
  },
  criarProduto: (dados) => requisitar('/produtos', { method: 'POST', body: JSON.stringify(dados) }),
  atualizarProduto: (id, dados) => requisitar(`/produtos/${id}`, { method: 'PUT', body: JSON.stringify(dados) }),
  removerProduto: (id) => requisitar(`/produtos/${id}`, { method: 'DELETE' }),

  listarPedidos: () => requisitar('/pedidos'),
  criarPedido: (dados) => requisitar('/pedidos', { method: 'POST', body: JSON.stringify(dados) }),
  cancelarPedido: (id) => requisitar(`/pedidos/${id}/cancelar`, { method: 'PATCH' }),

  buscarCep: (cep) => requisitar(`/cep/${String(cep).replace(/\D/g, '')}`),
  dashboard: () => requisitar('/relatorios/dashboard')
};
