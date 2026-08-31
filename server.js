const express = require('express');
const cors = require('cors');
const path = require('path');

const produtoRoutes = require('./src/routes/produtoRoutes');
const pedidoRoutes = require('./src/routes/pedidoRoutes');
const cepRoutes = require('./src/routes/cepRoutes');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/produtos', produtoRoutes);
app.use('/api/pedidos', pedidoRoutes);
app.use('/api/cep', cepRoutes);

app.listen(PORT, () => {
  console.log('Servidor rodando em http://localhost:' + PORT);
});
