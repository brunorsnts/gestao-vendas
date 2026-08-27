import { criarApp } from './src/app.js';
import { PORTA } from './src/config.js';
import { carregarDadosIniciais } from './src/seed.js';

await carregarDadosIniciais();

const app = criarApp();

app.listen(PORTA, () => {
  console.log(`Servidor rodando em http://localhost:${PORTA}`);
  console.log('Para encerrar, pressione Ctrl + C');
});
