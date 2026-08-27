import { api } from './api.js';
import { blocoVazio, formatarMoeda } from './formatadores.js';

export function iniciarDashboard() {
  document.getElementById('btn-atualizar-dashboard').addEventListener('click', carregarDashboard);
}

export async function carregarDashboard() {
  const indicadores = document.getElementById('indicadores');
  const grafico = document.getElementById('grafico-categorias');
  const ranking = document.getElementById('ranking-produtos');

  let dados;
  try {
    dados = await api.dashboard();
  } catch (erro) {
    indicadores.replaceChildren(blocoVazio(erro.message));
    return;
  }

  indicadores.replaceChildren(
    montarIndicador('Faturamento', formatarMoeda(dados.faturamento), `${dados.totalPedidos} pedido(s)`),
    montarIndicador('Ticket médio', formatarMoeda(dados.ticketMedio), 'por pedido'),
    montarIndicador('Itens vendidos', String(dados.itensVendidos), 'unidades'),
    montarIndicador(
      'Mais vendido',
      dados.produtoMaisVendido?.nome ?? 'sem vendas',
      dados.produtoMaisVendido ? `${dados.produtoMaisVendido.quantidade} unidade(s)` : ''
    ),
    montarIndicador('Média do catálogo', formatarMoeda(dados.catalogo.media), `${dados.catalogo.quantidade} produto(s)`)
  );

  if (dados.porCategoria.length === 0) {
    grafico.replaceChildren(blocoVazio('Ainda não há vendas.'));
  } else {
    const maior = Math.max(...dados.porCategoria.map((c) => c.receita));
    grafico.replaceChildren(...dados.porCategoria.map((c) => montarBarra(c, maior)));
  }

  if (dados.rankingProdutos.length === 0) {
    ranking.replaceChildren(blocoVazio('Nenhum produto vendido ainda.'));
  } else {
    ranking.replaceChildren(...dados.rankingProdutos.map(montarLinhaRanking));
  }
}

function montarIndicador(rotulo, valor, nota) {
  const div = document.createElement('div');
  div.className = 'indicador';

  const r = document.createElement('div');
  r.className = 'indicador__rotulo';
  r.textContent = rotulo;

  const v = document.createElement('div');
  v.className = 'indicador__valor';
  v.textContent = valor;

  const n = document.createElement('div');
  n.className = 'indicador__nota';
  n.textContent = nota;

  div.append(r, v, n);
  return div;
}

function montarBarra(categoria, maior) {
  const bloco = document.createElement('div');

  const rotulo = document.createElement('div');
  rotulo.className = 'barra__rotulo';

  const nome = document.createElement('span');
  nome.textContent = categoria.categoria;
  const valor = document.createElement('span');
  valor.textContent = formatarMoeda(categoria.receita);
  rotulo.append(nome, valor);

  const trilho = document.createElement('div');
  trilho.className = 'barra__trilho';

  const preenchimento = document.createElement('div');
  preenchimento.className = 'barra__preenchimento';
  preenchimento.style.width = `${maior > 0 ? (categoria.receita / maior) * 100 : 0}%`;
  trilho.appendChild(preenchimento);

  bloco.append(rotulo, trilho);
  return bloco;
}

function montarLinhaRanking(produto, indice) {
  const linha = document.createElement('div');
  linha.className = 'linha';

  const info = document.createElement('div');
  info.className = 'linha__info';

  const titulo = document.createElement('div');
  titulo.className = 'linha__titulo';
  titulo.textContent = `${indice + 1}. ${produto.nome}`;

  const sub = document.createElement('div');
  sub.className = 'linha__sub';
  sub.textContent = `${produto.quantidade} unidade(s) | ${formatarMoeda(produto.receita)}`;

  info.append(titulo, sub);
  linha.appendChild(info);
  return linha;
}
