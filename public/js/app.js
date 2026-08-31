const API = '/api';

let produtos = [];
let categorias = [];
let carrinho = [];
let enderecoAtual = '';

// ----- abas -----

const botoesAba = document.querySelectorAll('.btn-aba');

botoesAba.forEach(botao => {
  botao.addEventListener('click', () => {
    botoesAba.forEach(b => b.classList.remove('ativa'));
    document.querySelectorAll('.aba').forEach(a => a.classList.remove('ativa'));

    botao.classList.add('ativa');
    document.getElementById('aba-' + botao.dataset.aba).classList.add('ativa');

    if (botao.dataset.aba === 'pedidos') {
      carregarPedidos();
    }
  });
});

// ----- categorias -----

async function carregarCategorias() {
  const resposta = await fetch(API + '/categorias');
  categorias = await resposta.json();

  const filtro = document.getElementById('filtro-categoria');
  const selectForm = document.getElementById('categoria');
  filtro.innerHTML = '<option value="">Todas as categorias</option>';
  selectForm.innerHTML = '';

  categorias.forEach(c => {
    filtro.innerHTML += '<option value="' + c.id + '">' + c.nome + '</option>';
    selectForm.innerHTML += '<option value="' + c.id + '">' + c.nome + '</option>';
  });

  const lista = document.getElementById('lista-categorias');
  lista.innerHTML = '';
  categorias.forEach(c => {
    const chip = document.createElement('span');
    chip.className = 'chip-categoria';
    chip.textContent = c.nome + ' ';

    const btn = document.createElement('button');
    btn.textContent = 'x';
    btn.title = 'Excluir categoria';
    btn.addEventListener('click', async () => {
      if (!confirm('Excluir a categoria "' + c.nome + '"?')) return;
      const resp = await fetch(API + '/categorias/' + c.id, { method: 'DELETE' });
      const dados = await resp.json();
      const msg = document.getElementById('msg-categoria');
      msg.textContent = resp.ok ? dados.mensagem : dados.erro;
      msg.className = resp.ok ? 'mensagem sucesso' : 'mensagem erro';
      carregarCategorias();
    });

    chip.appendChild(btn);
    lista.appendChild(chip);
  });
}

document.getElementById('form-categoria').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const msg = document.getElementById('msg-categoria');

  const resposta = await fetch(API + '/categorias', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nome: document.getElementById('categoria-nome').value,
      descricao: document.getElementById('categoria-descricao').value
    })
  });
  const dados = await resposta.json();

  if (!resposta.ok) {
    msg.textContent = dados.erro;
    msg.className = 'mensagem erro';
    return;
  }

  msg.textContent = 'Categoria "' + dados.nome + '" criada!';
  msg.className = 'mensagem sucesso';
  document.getElementById('form-categoria').reset();
  carregarCategorias();
});

// ----- catálogo -----

async function carregarProdutos() {
  try {
    const resposta = await fetch(API + '/produtos');
    produtos = await resposta.json();
    mostrarCatalogo();
    mostrarTabelaProdutos();
  } catch (e) {
    document.getElementById('lista-catalogo').innerHTML = '<p>Erro ao carregar os produtos. O servidor está rodando?</p>';
  }
}

function formatarPreco(valor) {
  return 'R$ ' + valor.toFixed(2).replace('.', ',');
}

function mostrarCatalogo() {
  const busca = document.getElementById('busca').value.toLowerCase();
  const categoriaFiltro = document.getElementById('filtro-categoria').value;
  const lista = document.getElementById('lista-catalogo');
  lista.innerHTML = '';

  let filtrados = produtos.filter(p => p.nome.toLowerCase().includes(busca));
  if (categoriaFiltro) {
    filtrados = filtrados.filter(p => p.categoriaId === Number(categoriaFiltro));
  }

  if (filtrados.length === 0) {
    lista.innerHTML = '<p>Nenhum produto encontrado.</p>';
    return;
  }

  filtrados.forEach(p => {
    const card = document.createElement('div');
    card.className = 'card';

    let precoHtml = '<span class="preco">' + formatarPreco(p.precoFinal) + '</span>';
    if (p.desconto > 0) {
      precoHtml = '<span class="preco-antigo">' + formatarPreco(p.preco) + '</span>' + precoHtml;
    }

    card.innerHTML =
      '<h3>' + p.nome + '</h3>' +
      '<p class="categoria">' + p.categoria + '</p>' +
      '<p>' + precoHtml + '</p>' +
      '<p class="estoque">Estoque: ' + p.estoque + '</p>';

    const botao = document.createElement('button');
    botao.textContent = 'Adicionar ao carrinho';
    if (p.estoque === 0) {
      botao.textContent = 'Sem estoque';
      botao.disabled = true;
    }
    botao.addEventListener('click', () => adicionarAoCarrinho(p.id));
    card.appendChild(botao);

    lista.appendChild(card);
  });
}

document.getElementById('busca').addEventListener('input', mostrarCatalogo);
document.getElementById('filtro-categoria').addEventListener('change', mostrarCatalogo);

// ----- carrinho -----

function adicionarAoCarrinho(produtoId) {
  const produto = produtos.find(p => p.id === produtoId);
  const item = carrinho.find(i => i.produtoId === produtoId);

  if (item) {
    if (item.quantidade + 1 > produto.estoque) {
      alert('Não tem mais estoque desse produto');
      return;
    }
    item.quantidade++;
  } else {
    carrinho.push({ produtoId: produtoId, quantidade: 1 });
  }

  mostrarCarrinho();
}

function mudarQuantidade(produtoId, valor) {
  const item = carrinho.find(i => i.produtoId === produtoId);
  const produto = produtos.find(p => p.id === produtoId);

  item.quantidade += valor;

  if (item.quantidade <= 0) {
    carrinho = carrinho.filter(i => i.produtoId !== produtoId);
  } else if (item.quantidade > produto.estoque) {
    item.quantidade = produto.estoque;
    alert('Quantidade máxima em estoque: ' + produto.estoque);
  }

  mostrarCarrinho();
}

function mostrarCarrinho() {
  const div = document.getElementById('itens-carrinho');
  div.innerHTML = '';
  let total = 0;
  let qtdTotal = 0;

  if (carrinho.length === 0) {
    div.innerHTML = '<p>O carrinho está vazio.</p>';
  }

  carrinho.forEach(item => {
    const produto = produtos.find(p => p.id === item.produtoId);
    const subtotal = produto.precoFinal * item.quantidade;
    total += subtotal;
    qtdTotal += item.quantidade;

    const linha = document.createElement('div');
    linha.className = 'item-carrinho';
    linha.innerHTML =
      '<div><strong>' + produto.nome + '</strong><br>' +
      formatarPreco(produto.precoFinal) + ' x ' + item.quantidade +
      ' = ' + formatarPreco(subtotal) + '</div>';

    const controles = document.createElement('div');
    controles.className = 'controles';

    const btnMenos = document.createElement('button');
    btnMenos.textContent = '-';
    btnMenos.addEventListener('click', () => mudarQuantidade(item.produtoId, -1));

    const btnMais = document.createElement('button');
    btnMais.textContent = '+';
    btnMais.addEventListener('click', () => mudarQuantidade(item.produtoId, 1));

    const btnRemover = document.createElement('button');
    btnRemover.textContent = 'Remover';
    btnRemover.className = 'btn-vermelho';
    btnRemover.addEventListener('click', () => {
      carrinho = carrinho.filter(i => i.produtoId !== item.produtoId);
      mostrarCarrinho();
    });

    controles.appendChild(btnMenos);
    controles.appendChild(btnMais);
    controles.appendChild(btnRemover);
    linha.appendChild(controles);
    div.appendChild(linha);
  });

  document.getElementById('total-carrinho').textContent = carrinho.length > 0 ? 'Total: ' + formatarPreco(total) : '';
  document.getElementById('qtd-carrinho').textContent = qtdTotal;
}

// ----- CEP -----

document.getElementById('btn-cep').addEventListener('click', async () => {
  const cep = document.getElementById('cep').value;
  const p = document.getElementById('endereco-encontrado');
  p.textContent = 'Buscando...';

  try {
    const resposta = await fetch(API + '/cep/' + cep);
    const dados = await resposta.json();

    if (!resposta.ok) {
      p.textContent = dados.erro;
      enderecoAtual = '';
      return;
    }

    enderecoAtual = dados.logradouro + ', ' + dados.bairro + ' - ' + dados.cidade + '/' + dados.uf;
    p.textContent = 'Endereço: ' + enderecoAtual;
  } catch (e) {
    p.textContent = 'Erro ao buscar o CEP';
  }
});

// ----- pedidos -----

document.getElementById('form-pedido').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const msg = document.getElementById('msg-pedido');

  if (carrinho.length === 0) {
    msg.textContent = 'Adicione produtos ao carrinho primeiro';
    msg.className = 'mensagem erro';
    return;
  }

  const pedido = {
    cliente: document.getElementById('cliente').value,
    endereco: enderecoAtual,
    itens: carrinho
  };

  try {
    const resposta = await fetch(API + '/pedidos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pedido)
    });
    const dados = await resposta.json();

    if (!resposta.ok) {
      msg.textContent = dados.erro;
      msg.className = 'mensagem erro';
      return;
    }

    msg.textContent = 'Pedido #' + dados.id + ' criado com sucesso!';
    msg.className = 'mensagem sucesso';
    carrinho = [];
    enderecoAtual = '';
    document.getElementById('form-pedido').reset();
    document.getElementById('endereco-encontrado').textContent = '';
    mostrarCarrinho();
    carregarProdutos();
  } catch (e) {
    msg.textContent = 'Erro ao enviar o pedido';
    msg.className = 'mensagem erro';
  }
});

async function carregarPedidos() {
  const div = document.getElementById('lista-pedidos');

  const resposta = await fetch(API + '/pedidos');
  const pedidos = await resposta.json();

  div.innerHTML = '';

  if (pedidos.length === 0) {
    div.innerHTML = '<p>Nenhum pedido cadastrado ainda.</p>';
    return;
  }

  pedidos.forEach(pedido => {
    const card = document.createElement('div');
    card.className = 'pedido';

    const data = new Date(pedido.data).toLocaleString('pt-BR');
    let itensHtml = '';
    pedido.itens.forEach(item => {
      itensHtml += '<li>' + item.quantidade + 'x ' + item.nome + ' - ' + formatarPreco(item.subtotal) + '</li>';
    });

    card.innerHTML =
      '<div class="cabecalho-pedido">' +
      '<strong>Pedido #' + pedido.id + ' - ' + pedido.cliente + '</strong>' +
      '<span class="status ' + pedido.status + '">' + pedido.status + '</span>' +
      '</div>' +
      '<p>' + data + (pedido.endereco ? ' | ' + pedido.endereco : '') + '</p>' +
      '<ul>' + itensHtml + '</ul>' +
      '<strong>Total: ' + formatarPreco(pedido.total) + '</strong>';

    const acoes = document.createElement('div');
    acoes.className = 'acoes-pedido';

    const select = document.createElement('select');
    ['pendente', 'pago', 'enviado', 'entregue', 'cancelado'].forEach(s => {
      const opcao = document.createElement('option');
      opcao.value = s;
      opcao.textContent = s;
      if (s === pedido.status) opcao.selected = true;
      select.appendChild(opcao);
    });

    const btnStatus = document.createElement('button');
    btnStatus.textContent = 'Atualizar status';
    btnStatus.addEventListener('click', async () => {
      await fetch(API + '/pedidos/' + pedido.id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: select.value })
      });
      carregarPedidos();
    });

    const btnExcluir = document.createElement('button');
    btnExcluir.textContent = 'Excluir';
    btnExcluir.className = 'btn-vermelho';
    btnExcluir.addEventListener('click', async () => {
      if (!confirm('Excluir o pedido #' + pedido.id + '? Os itens voltam para o estoque.')) return;
      await fetch(API + '/pedidos/' + pedido.id, { method: 'DELETE' });
      carregarPedidos();
      carregarProdutos();
    });

    acoes.appendChild(select);
    acoes.appendChild(btnStatus);
    acoes.appendChild(btnExcluir);
    card.appendChild(acoes);
    div.appendChild(card);
  });
}

// ----- gerenciar produtos -----

function mostrarTabelaProdutos() {
  const tbody = document.querySelector('#tabela-produtos tbody');
  tbody.innerHTML = '';

  produtos.forEach(p => {
    const tr = document.createElement('tr');
    tr.innerHTML =
      '<td>' + p.id + '</td>' +
      '<td>' + p.nome + '</td>' +
      '<td>' + p.categoria + '</td>' +
      '<td>' + formatarPreco(p.preco) + '</td>' +
      '<td>' + p.estoque + '</td>' +
      '<td>' + p.desconto + '%</td>';

    const td = document.createElement('td');

    const btnEditar = document.createElement('button');
    btnEditar.textContent = 'Editar';
    btnEditar.addEventListener('click', () => preencherFormulario(p));

    const btnExcluir = document.createElement('button');
    btnExcluir.textContent = 'Excluir';
    btnExcluir.className = 'btn-vermelho';
    btnExcluir.addEventListener('click', async () => {
      if (!confirm('Excluir o produto "' + p.nome + '"?')) return;
      const resposta = await fetch(API + '/produtos/' + p.id, { method: 'DELETE' });
      const dados = await resposta.json();
      const msg = document.getElementById('msg-produto');
      msg.textContent = resposta.ok ? dados.mensagem : dados.erro;
      msg.className = resposta.ok ? 'mensagem sucesso' : 'mensagem erro';
      carregarProdutos();
    });

    td.appendChild(btnEditar);
    td.appendChild(btnExcluir);
    tr.appendChild(td);
    tbody.appendChild(tr);
  });
}

function preencherFormulario(p) {
  document.getElementById('titulo-form').textContent = 'Editar Produto #' + p.id;
  document.getElementById('produto-id').value = p.id;
  document.getElementById('nome').value = p.nome;
  document.getElementById('preco').value = p.preco;
  document.getElementById('categoria').value = p.categoriaId;
  document.getElementById('estoque').value = p.estoque;
  document.getElementById('desconto').value = p.desconto;
  document.getElementById('btn-cancelar').classList.remove('escondido');
}

function limparFormulario() {
  document.getElementById('titulo-form').textContent = 'Cadastrar Produto';
  document.getElementById('form-produto').reset();
  document.getElementById('produto-id').value = '';
  document.getElementById('btn-cancelar').classList.add('escondido');
}

document.getElementById('btn-cancelar').addEventListener('click', limparFormulario);

document.getElementById('form-produto').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const msg = document.getElementById('msg-produto');

  const id = document.getElementById('produto-id').value;
  const produto = {
    nome: document.getElementById('nome').value,
    preco: Number(document.getElementById('preco').value),
    categoriaId: Number(document.getElementById('categoria').value),
    estoque: Number(document.getElementById('estoque').value),
    desconto: Number(document.getElementById('desconto').value)
  };

  const url = id ? API + '/produtos/' + id : API + '/produtos';
  const metodo = id ? 'PUT' : 'POST';

  try {
    const resposta = await fetch(url, {
      method: metodo,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(produto)
    });
    const dados = await resposta.json();

    if (!resposta.ok) {
      msg.textContent = dados.erro;
      msg.className = 'mensagem erro';
      return;
    }

    msg.textContent = id ? 'Produto atualizado!' : 'Produto "' + dados.nome + '" cadastrado!';
    msg.className = 'mensagem sucesso';
    limparFormulario();
    carregarProdutos();
  } catch (e) {
    msg.textContent = 'Erro ao salvar o produto';
    msg.className = 'mensagem erro';
  }
});

// ----- início -----

carregarCategorias();
carregarProdutos();
mostrarCarrinho();
