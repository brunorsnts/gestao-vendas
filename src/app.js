import express from 'express';
import cors from 'cors';
import { PASTA_PUBLICA } from './config.js';
import { rotasDeProdutos } from './routes/produtos.routes.js';
import { rotasDePedidos } from './routes/pedidos.routes.js';
import { rotasDeCep } from './routes/cep.routes.js';
import { rotasDeRelatorios } from './routes/relatorios.routes.js';
import { ProdutoService } from './services/produtoService.js';
import { PedidoService } from './services/pedidoService.js';

export function criarApp({ produtoService, pedidoService } = {}) {
  const produtos = produtoService ?? new ProdutoService();
  const pedidos = pedidoService ?? new PedidoService(undefined, produtos);

  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use(express.static(PASTA_PUBLICA));

  app.get('/api/saude', (req, res) => res.json({ ok: true, versao: '2.0.0' }));
  app.use('/api/produtos', rotasDeProdutos(produtos));
  app.use('/api/pedidos', rotasDePedidos(pedidos));
  app.use('/api/cep', rotasDeCep());
  app.use('/api/relatorios', rotasDeRelatorios(produtos, pedidos));

  app.use('/api', (req, res) => {
    res.status(404).json({ erro: `Rota não encontrada: ${req.method} ${req.originalUrl}` });
  });

  app.use((erro, req, res, next) => {
    const status = erro.status ?? 500;
    if (status === 500) console.error(erro);
    res.status(status).json({ erro: status === 500 ? 'Erro interno no servidor.' : erro.message });
  });

  return app;
}
