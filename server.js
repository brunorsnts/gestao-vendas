const express = require('express');
const cors = require('cors');
const path = require('path');
const swaggerUi = require('swagger-ui-express');

const swaggerDoc = require('./src/swagger');
const produtoRoutes = require('./src/routes/produtoRoutes');
const categoriaRoutes = require('./src/routes/categoriaRoutes');
const pedidoRoutes = require('./src/routes/pedidoRoutes');
const usuarioRoutes = require('./src/routes/usuarioRoutes');
const carrinhoRoutes = require('./src/routes/carrinhoRoutes');
const favoritoRoutes = require('./src/routes/favoritoRoutes');
const cepRoutes = require('./src/routes/cepRoutes');
const usuarioController = require('./src/controllers/usuarioController');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));

app.use('/api/produtos', produtoRoutes);
app.use('/api/categorias', categoriaRoutes);
app.use('/api/pedidos', pedidoRoutes);
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/carrinho', carrinhoRoutes);
app.use('/api/favoritos', favoritoRoutes);
app.use('/api/cep', cepRoutes);
app.post('/api/login', usuarioController.login);

app.listen(PORT, () => {
  console.log('Servidor rodando em http://localhost:' + PORT);
  console.log('Documentação em http://localhost:' + PORT + '/api-docs');
});
