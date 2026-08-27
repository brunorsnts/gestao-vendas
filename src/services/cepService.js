import { URL_VIACEP } from '../config.js';
import { validarCep } from '../utils/validadores.js';
import { NaoEncontradoError, ServicoExternoError } from '../erros.js';

// Consulta o endereço na API pública ViaCEP usando async/await.
export async function buscarEnderecoPorCep(cepBruto) {
  const cep = validarCep(cepBruto);

  let resposta;
  try {
    resposta = await fetch(`${URL_VIACEP}/${cep}/json/`);
  } catch {
    throw new ServicoExternoError('Não foi possível conectar à API de CEP. Verifique a internet.');
  }

  if (!resposta.ok) {
    throw new ServicoExternoError(`A API de CEP respondeu com status ${resposta.status}.`);
  }

  const dados = await resposta.json();
  if (dados.erro) {
    throw new NaoEncontradoError(`CEP ${formatarCep(cep)} não encontrado.`);
  }

  return {
    cep,
    cepFormatado: formatarCep(cep),
    logradouro: dados.logradouro ?? '',
    bairro: dados.bairro ?? '',
    cidade: dados.localidade ?? '',
    uf: dados.uf ?? ''
  };
}

export function formatarCep(cep) {
  const digitos = String(cep).replace(/\D/g, '');
  return `${digitos.slice(0, 5)}-${digitos.slice(5)}`;
}
