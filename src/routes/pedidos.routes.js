import { Router } from 'express';
import { PedidoService } from '../services/pedidoService.js';

export function rotasDePedidos(servico = new PedidoService()) {
  const rotas = Router();

  rotas.get('/', async (req, res, next) => {
    try {
      const pedidos = await servico.listar(req.query);
      res.json(pedidos.map((p) => p.paraJSON()));
    } catch (erro) {
      next(erro);
    }
  });

  rotas.get('/:id', async (req, res, next) => {
    try {
      const pedido = await servico.obter(req.params.id);
      res.json(pedido.paraJSON());
    } catch (erro) {
      next(erro);
    }
  });

  rotas.post('/', async (req, res, next) => {
    try {
      const pedido = await servico.criar(req.body);
      res.status(201).json(pedido.paraJSON());
    } catch (erro) {
      next(erro);
    }
  });

  rotas.patch('/:id/cancelar', async (req, res, next) => {
    try {
      const pedido = await servico.cancelar(req.params.id);
      res.json(pedido.paraJSON());
    } catch (erro) {
      next(erro);
    }
  });

  return rotas;
}
