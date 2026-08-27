import { Router } from 'express';
import { ProdutoService } from '../services/produtoService.js';
import { PedidoService } from '../services/pedidoService.js';

export function rotasDeRelatorios(produtoService = new ProdutoService(), pedidoService = new PedidoService()) {
  const rotas = Router();

  rotas.get('/media-precos', async (req, res, next) => {
    try {
      res.json(await produtoService.calcularMediaDePrecos(req.query));
    } catch (erro) {
      next(erro);
    }
  });

  rotas.get('/media-por-categoria', async (req, res, next) => {
    try {
      res.json(await produtoService.mediaPorCategoria());
    } catch (erro) {
      next(erro);
    }
  });

  rotas.get('/dashboard', async (req, res, next) => {
    try {
      const [resumo, catalogo] = await Promise.all([
        pedidoService.gerarResumo(),
        produtoService.calcularMediaDePrecos()
      ]);
      res.json({ ...resumo, catalogo });
    } catch (erro) {
      next(erro);
    }
  });

  return rotas;
}
