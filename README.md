# Sistema de Gestão de Vendas | Atividade 4

Continuação do sistema das atividades anteriores. Nesta etapa a API ganhou
categorias, usuários com login, carrinho e favoritos por usuário, paginação,
mais validações e documentação com Swagger. Os dados continuam salvos em
arquivos JSON na pasta `data/` e o projeto segue o padrão MVC.

## O que mudou desde a Atividade 3

- **CRUD de categorias** integrado com produtos: agora o produto guarda um
  `categoriaId`, a API valida se a categoria existe e não deixa excluir
  categoria que ainda tem produtos.
- **Usuários e login**: cadastro com validação de nome, e-mail e senha,
  e rota `/api/login` que devolve um token.
- **Carrinho por usuário**: agora o carrinho também existe no back-end, com
  rotas para ver, adicionar, mudar quantidade, remover item e esvaziar.
- **Favoritos por usuário**: adicionar, listar e remover.
- **Pedido a partir do carrinho**: criando um pedido só com o `usuarioId`,
  a API usa os itens do carrinho dele e depois esvazia o carrinho.
- **Rota própria de status**: `PATCH /api/pedidos/:id/status`, com regra de
  que pedido entregue ou cancelado não muda mais.
- **Paginação** na listagem de produtos e pedidos (`?pagina=1&limite=5`) e
  filtros por nome e categoria.
- **Mais validações**: tipos (número, inteiro, string), faixas (desconto 0 a
  100), arrays (itens do pedido precisam ser uma lista de objetos), e-mail
  com formato válido etc.
- **Swagger** documentando todos os endpoints em `/api-docs`.
- **Collection do Thunder Client** com exemplos prontos de requisição.
- **Checklist de testes manuais** em `docs/testes-manuais.md`.

## Como rodar

Precisa do Node.js 18 ou mais novo.

```bash
npm install
npm start
```

- Front-end: <http://localhost:3000>
- Documentação Swagger: <http://localhost:3000/api-docs>

Para desenvolver com reinício automático: `npm run dev` (nodemon).

Usuário de teste que já vem cadastrado: `bruno@teste.com` / senha `123456`.

O CORS já está habilitado no `server.js` (`app.use(cors())`), então a API
aceita requisições de outras origens, tipo um front-end rodando em outra porta.

## Estrutura do projeto (MVC)

```
gestao-vendas/
├── server.js                          ponto de entrada, Express, CORS e Swagger
├── thunder-collection_gestao-vendas.json   collection para importar no Thunder Client
├── docs/
│   └── testes-manuais.md              checklist de testes manuais
├── data/                              "banco de dados" em JSON
│   ├── categorias.json
│   ├── produtos.json
│   ├── usuarios.json
│   ├── carrinhos.json
│   ├── favoritos.json
│   └── pedidos.json
├── src/
│   ├── swagger.js                     especificação OpenAPI da API
│   ├── models/                        Model: classes e acesso aos arquivos JSON
│   │   ├── Categoria.js
│   │   ├── Produto.js
│   │   ├── Usuario.js
│   │   ├── Carrinho.js
│   │   ├── Favorito.js
│   │   └── Pedido.js
│   ├── controllers/                   Controller: regras e respostas da API
│   │   ├── categoriaController.js
│   │   ├── produtoController.js
│   │   ├── usuarioController.js
│   │   ├── carrinhoController.js
│   │   ├── favoritoController.js
│   │   ├── pedidoController.js
│   │   └── cepController.js
│   └── routes/                        rotas da API
└── public/                            View: front-end
    ├── index.html
    ├── css/style.css
    └── js/app.js
```

## Endpoints da API

A lista completa, com todos os schemas e exemplos, está no Swagger
(<http://localhost:3000/api-docs>). Resumo:

### Categorias

| Método | Rota | O que faz |
| --- | --- | --- |
| GET | `/api/categorias` | lista as categorias |
| GET | `/api/categorias/:id` | busca uma categoria |
| GET | `/api/categorias/:id/produtos` | lista os produtos da categoria |
| POST | `/api/categorias` | cadastra (nome único) |
| PUT | `/api/categorias/:id` | atualiza |
| DELETE | `/api/categorias/:id` | exclui (só se não tiver produtos) |

### Produtos

| Método | Rota | O que faz |
| --- | --- | --- |
| GET | `/api/produtos` | lista; aceita `?nome=`, `?categoriaId=`, `?pagina=` e `?limite=` |
| GET | `/api/produtos/:id` | busca um produto |
| POST | `/api/produtos` | cadastra (valida a categoria) |
| PUT | `/api/produtos/:id` | atualiza (pode mandar só alguns campos) |
| DELETE | `/api/produtos/:id` | exclui |

Com paginação a resposta vira um objeto:

```json
{
  "pagina": 1,
  "limite": 5,
  "total": 8,
  "totalPaginas": 2,
  "produtos": [ ... ]
}
```

### Usuários e Login

| Método | Rota | O que faz |
| --- | --- | --- |
| GET | `/api/usuarios` | lista (sem mostrar a senha) |
| GET | `/api/usuarios/:id` | busca um usuário |
| POST | `/api/usuarios` | cadastra (e-mail único, senha mínima de 6) |
| PUT | `/api/usuarios/:id` | atualiza |
| DELETE | `/api/usuarios/:id` | exclui |
| POST | `/api/login` | login com e-mail e senha, devolve um token |

Exemplo de login:

```
POST /api/login
{ "email": "bruno@teste.com", "senha": "123456" }
```

```json
{
  "mensagem": "Login realizado com sucesso",
  "usuario": { "id": 1, "nome": "Bruno", "email": "bruno@teste.com" },
  "token": "YnJ1bm9AdGVzdGUuY29tOjE3..."
}
```

### Carrinho (por usuário)

| Método | Rota | O que faz |
| --- | --- | --- |
| GET | `/api/carrinho/:usuarioId` | mostra o carrinho com subtotais e total |
| POST | `/api/carrinho/:usuarioId/itens` | adiciona um produto (`produtoId`, `quantidade`) |
| PUT | `/api/carrinho/:usuarioId/itens/:produtoId` | muda a quantidade |
| DELETE | `/api/carrinho/:usuarioId/itens/:produtoId` | remove um item |
| DELETE | `/api/carrinho/:usuarioId` | esvazia o carrinho |

### Favoritos (por usuário)

| Método | Rota | O que faz |
| --- | --- | --- |
| GET | `/api/favoritos/:usuarioId` | lista os favoritos |
| POST | `/api/favoritos` | adiciona (`usuarioId`, `produtoId`) |
| DELETE | `/api/favoritos/:usuarioId/:produtoId` | remove |

### Pedidos

| Método | Rota | O que faz |
| --- | --- | --- |
| GET | `/api/pedidos` | lista; aceita `?pagina=` e `?limite=` |
| GET | `/api/pedidos/:id` | busca um pedido |
| POST | `/api/pedidos` | cria com itens no body, ou só com `usuarioId` para usar o carrinho |
| PUT | `/api/pedidos/:id` | atualiza cliente, endereço ou status |
| PATCH | `/api/pedidos/:id/status` | muda só o status (entregue/cancelado não muda mais) |
| DELETE | `/api/pedidos/:id` | exclui e devolve os itens ao estoque |

Status possíveis: `pendente`, `pago`, `enviado`, `entregue`, `cancelado`.

### CEP

| Método | Rota | O que faz |
| --- | --- | --- |
| GET | `/api/cep/:cep` | consulta o endereço na ViaCEP |

Quando algo dá errado a API responde com o código HTTP certo (400, 401 ou 404)
e um JSON no formato `{ "erro": "mensagem explicando" }`.

## Documentação e testes

- **Swagger**: com o servidor rodando, abrir <http://localhost:3000/api-docs>.
  Dá para testar todas as rotas por ali mesmo, com os schemas e exemplos.
- **Thunder Client**: no VS Code, abrir o Thunder Client → Collections →
  Import → escolher o arquivo `thunder-collection_gestao-vendas.json`. A
  collection tem exemplos de login, criar produto, adicionar ao carrinho,
  criar pedido e o resto do CRUD.
- **Testes manuais**: o roteiro completo com 60 casos (campos obrigatórios,
  tipos, status codes) está em [`docs/testes-manuais.md`](docs/testes-manuais.md).

## Front-end

O front-end (pasta `public`) consome a API com `fetch` e tem quatro telas:
Catálogo (com busca e filtro por categoria), Carrinho, Pedidos (mudar status
e excluir) e Gerenciar Produtos (CRUD de produtos e de categorias).

## Vídeo de apresentação

Link: (colocar aqui o link do vídeo no YouTube)
