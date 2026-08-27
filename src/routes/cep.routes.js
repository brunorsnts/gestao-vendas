import { Router } from 'express';
import { buscarEnderecoPorCep } from '../services/cepService.js';

export function rotasDeCep() {
  const rotas = Router();

  rotas.get('/:cep', async (req, res, next) => {
    try {
      const endereco = await buscarEnderecoPorCep(req.params.cep);
      res.json(endereco);
    } catch (erro) {
      next(erro);
    }
  });

  return rotas;
}
