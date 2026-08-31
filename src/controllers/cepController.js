async function buscar(req, res) {
  const cep = req.params.cep.replace(/\D/g, '');

  if (cep.length !== 8) {
    return res.status(400).json({ erro: 'CEP inválido, use 8 números' });
  }

  try {
    const resposta = await fetch('https://viacep.com.br/ws/' + cep + '/json/');
    const dados = await resposta.json();

    if (dados.erro) {
      return res.status(404).json({ erro: 'CEP não encontrado' });
    }

    res.json({
      cep: dados.cep,
      logradouro: dados.logradouro,
      bairro: dados.bairro,
      cidade: dados.localidade,
      uf: dados.uf
    });
  } catch (e) {
    res.status(500).json({ erro: 'Não foi possível consultar o CEP agora' });
  }
}

module.exports = { buscar };
