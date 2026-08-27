import { Router } from 'express';
import { ProdutoService } from '../services/produtoService.js';

export function rotasDeProdutos(servico = new ProdutoService()) {
  const rotas = Router();

  rotas.get('/', async (req, res, next) => {
    try {
      const produtos = await servico.listar(req.query);
      res.json(produtos.map((p) => p.paraJSON()));
    } catch (erro) {
      next(erro);
    }
  });

  rotas.get('/:id', async (req, res, next) => {
    try {
      const produto = await servico.obter(req.params.id);
      res.json(produto.paraJSON());
    } catch (erro) {
      next(erro);
    }
  });

  rotas.post('/', async (req, res, next) => {
    try {
      const produto = await servico.cadastrar(req.body);
      res.status(201).json(produto.paraJSON());
    } catch (erro) {
      next(erro);
    }
  });

  rotas.put('/:id', async (req, res, next) => {
    try {
      const produto = await servico.atualizar(req.params.id, req.body);
      res.json(produto.paraJSON());
    } catch (erro) {
      next(erro);
    }
  });

  rotas.delete('/:id', async (req, res, next) => {
    try {
      await servico.remover(req.params.id);
      res.status(204).end();
    } catch (erro) {
      next(erro);
    }
  });

  return rotas;
}
