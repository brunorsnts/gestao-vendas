const express = require('express');
const carrinhoController = require('../controllers/carrinhoController');

const router = express.Router();

router.get('/:usuarioId', carrinhoController.ver);
router.post('/:usuarioId/itens', carrinhoController.adicionarItem);
router.put('/:usuarioId/itens/:produtoId', carrinhoController.atualizarItem);
router.delete('/:usuarioId/itens/:produtoId', carrinhoController.removerItem);
router.delete('/:usuarioId', carrinhoController.limpar);

module.exports = router;
