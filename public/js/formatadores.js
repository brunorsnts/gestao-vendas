export function formatarMoeda(valor) {
  return Number(valor ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function formatarData(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

export function aplicarMascaraCep(input) {
  input.addEventListener('input', () => {
    const digitos = input.value.replace(/\D/g, '').slice(0, 8);
    input.value = digitos.length > 5 ? `${digitos.slice(0, 5)}-${digitos.slice(5)}` : digitos;
  });
}

export function avisar(mensagem, tipo = 'ok') {
  const aviso = document.createElement('div');
  aviso.className = `aviso aviso--${tipo}`;
  aviso.textContent = mensagem;
  document.getElementById('avisos').appendChild(aviso);
  setTimeout(() => aviso.remove(), 4000);
}

export function mostrarResultado(elemento, mensagem, tipo = 'ok', linhas = []) {
  elemento.className = `resultado resultado--${tipo}`;
  elemento.replaceChildren();

  const paragrafo = document.createElement('p');
  paragrafo.textContent = mensagem;
  elemento.appendChild(paragrafo);

  for (const linha of linhas) {
    const p = document.createElement('p');
    p.textContent = linha;
    elemento.appendChild(p);
  }
  elemento.hidden = false;
}

export function blocoVazio(texto) {
  const div = document.createElement('div');
  div.className = 'vazio';
  div.textContent = texto;
  return div;
}
