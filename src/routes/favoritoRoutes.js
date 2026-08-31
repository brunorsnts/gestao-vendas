const express = require('express');
const favoritoController = require('../controllers/favoritoController');

const router = express.Router();

router.get('/:usuarioId', favoritoController.listar);
router.post('/', favoritoController.adicionar);
router.delete('/:usuarioId/:produtoId', favoritoController.remover);

module.exports = router;
