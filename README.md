# Sistema de Gestão de Vendas | Atividade 3

Continuação do sistema das atividades anteriores. Nesta terceira parte o projeto
virou uma API REST completa feita com Node.js e Express, organizada no padrão
MVC (Model - View - Controller), com CRUD completo de produtos e de pedidos.
Os dados continuam salvos em arquivos JSON na pasta `data/`.

## O que mudou desde a Atividade 2

- O projeto foi reorganizado no padrão MVC: agora existem as pastas `models`,
  `controllers` e `routes`, e a pasta `public` funciona como a View.
- O CRUD ficou completo: antes só dava para cadastrar e listar, agora também dá
  para **atualizar** e **excluir** produtos e pedidos, tanto pela API quanto
  pela tela.
- Os pedidos ganharam status (pendente, pago, enviado, entregue, cancelado) que
  pode ser alterado pela tela de pedidos.
- Quando um pedido é excluído, os itens dele voltam para o estoque.
- O front-end foi refeito para consumir todas as rotas novas com `fetch`.
- Adicionado o nodemon para reiniciar o servidor sozinho durante o
  desenvolvimento (`npm run dev`).

## Como rodar

Precisa do Node.js 18 ou mais novo.

```bash
npm install
npm start
```

Depois é só abrir <http://localhost:3000> no navegador. O front-end já é servido
pelo próprio Express, então não precisa subir nada separado.

Para desenvolver com reinício automático:

```bash
npm run dev
```

## Estrutura do projeto (MVC)

```
gestao-vendas/
├── server.js                        ponto de entrada, configura o Express
├── data/                            "banco de dados" em JSON
│   ├── produtos.json
│   └── pedidos.json
├── src/
│   ├── models/                      Model: classes e acesso aos arquivos JSON
│   │   ├── Produto.js
│   │   └── Pedido.js
│   ├── controllers/                 Controller: regras e respostas da API
│   │   ├── produtoController.js
│   │   ├── pedidoController.js
│   │   └── cepController.js
│   └── routes/                      rotas da API
│       ├── produtoRoutes.js
│       ├── pedidoRoutes.js
│       └── cepRoutes.js
└── public/                          View: front-end
    ├── index.html
    ├── css/style.css
    └── js/app.js
```

## Endpoints da API

Todas as respostas são em JSON.

### Produtos

| Método | Rota | O que faz |
| --- | --- | --- |
| GET | `/api/produtos` | lista todos os produtos |
| GET | `/api/produtos/:id` | busca um produto pelo id |
| POST | `/api/produtos` | cadastra um produto |
| PUT | `/api/produtos/:id` | atualiza um produto |
| DELETE | `/api/produtos/:id` | exclui um produto |

Exemplo de cadastro:

```
POST /api/produtos
Content-Type: application/json

{
  "nome": "Mouse sem fio",
  "preco": 45.90,
  "categoria": "Eletrônicos",
  "estoque": 10,
  "desconto": 0
}
```

Resposta (201):

```json
{
  "id": 9,
  "nome": "Mouse sem fio",
  "preco": 45.9,
  "categoria": "Eletrônicos",
  "estoque": 10,
  "desconto": 0,
  "precoFinal": 45.9
}
```

Exemplo de atualização (pode mandar só os campos que quer mudar):

```
PUT /api/produtos/9
Content-Type: application/json

{ "preco": 39.90, "desconto": 10 }
```

### Pedidos

| Método | Rota | O que faz |
| --- | --- | --- |
| GET | `/api/pedidos` | lista todos os pedidos |
| GET | `/api/pedidos/:id` | busca um pedido pelo id |
| POST | `/api/pedidos` | cria um pedido (e baixa o estoque) |
| PUT | `/api/pedidos/:id` | atualiza o status, cliente ou endereço |
| DELETE | `/api/pedidos/:id` | exclui o pedido (devolve os itens ao estoque) |

Exemplo de criação:

```
POST /api/pedidos
Content-Type: application/json

{
  "cliente": "Maria Souza",
  "endereco": "Praça da Sé - São Paulo/SP",
  "itens": [
    { "produtoId": 1, "quantidade": 2 },
    { "produtoId": 4, "quantidade": 1 }
  ]
}
```

Resposta (201):

```json
{
  "id": 1,
  "cliente": "Maria Souza",
  "endereco": "Praça da Sé - São Paulo/SP",
  "itens": [
    { "produtoId": 1, "nome": "Arroz 5kg", "precoUnitario": 28.9, "quantidade": 2, "subtotal": 57.8 },
    { "produtoId": 4, "nome": "Detergente 500ml", "precoUnitario": 3.2, "quantidade": 1, "subtotal": 3.2 }
  ],
  "total": 61,
  "status": "pendente",
  "data": "2026-08-31T11:34:06.275Z"
}
```

Exemplo de mudança de status:

```
PUT /api/pedidos/1
Content-Type: application/json

{ "status": "pago" }
```

### CEP

| Método | Rota | O que faz |
| --- | --- | --- |
| GET | `/api/cep/:cep` | consulta o endereço na ViaCEP |

Quando algo dá errado a API responde com o código HTTP certo e um JSON no
formato `{ "erro": "mensagem explicando" }` (400 para dados inválidos e 404
quando não encontra).

## Front-end

O front-end (pasta `public`) tem quatro telas:

- **Catálogo**: lista os produtos com busca por nome e botão de adicionar ao
  carrinho.
- **Carrinho**: mostra os itens escolhidos, permite mudar a quantidade e
  finalizar o pedido informando o cliente e o CEP.
- **Pedidos**: lista os pedidos feitos, permite mudar o status e excluir.
- **Gerenciar Produtos**: formulário de cadastro/edição e tabela com todos os
  produtos, com botões de editar e excluir.

Tudo é feito chamando a API com `fetch`, então qualquer alteração aparece na
tela logo em seguida.

## Vídeo de apresentação

Link: (colocar aqui o link do vídeo no YouTube)
