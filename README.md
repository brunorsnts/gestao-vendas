# Sistema de Gestão de Vendas | Atividade 2

Continuação do sistema entregue na Atividade 1. Antes o projeto era só front-end,
com um array fixo de produtos dentro de um arquivo JavaScript. Agora ele tem um
back-end em Node.js com Express, classes com herança e polimorfismo, os dados
gravados em arquivos JSON e as operações externas feitas com async/await.

## O que mudou desde a Atividade 1

| | Atividade 1 | Atividade 2 |
| --- | --- | --- |
| Estrutura | só front-end, abrindo o index.html | front-end + back-end Node.js/Express |
| Dados | array fixo em `js/produtos.js` | `data/produtos.json` e `data/pedidos.json` |
| Produtos | objetos simples | classes `Produto`, `ProdutoPerecivel` e `ProdutoDigital` |
| Pedidos | não existiam | classes `Pedido` e `ItemPedido`, com histórico salvo em JSON |
| Consulta de CEP | o navegador chamava a ViaCEP | o back-end chama a ViaCEP e valida antes |
| Cadastro | não existia | cadastro pela web e pelo terminal |

## Como rodar

Precisa do Node.js 18 ou mais novo (o projeto usa o `fetch` nativo).

```bash
cd sistema-gestao-vendas
npm install
npm start
```

Depois é só abrir <http://localhost:3000>. Na primeira execução o sistema cria
sozinho os arquivos `data/produtos.json` e `data/pedidos.json` com um catálogo
de exemplo.

Outros comandos:

| Comando | O que faz |
| --- | --- |
| `npm start` | sobe o servidor na porta 3000 |
| `npm run dev` | sobe o servidor recarregando a cada alteração |
| `npm run cli` | abre o menu do sistema no terminal |
| `npm test` | roda os testes automatizados |
| `node src/seed.js --forcar` | volta o catálogo de exemplo e apaga os pedidos |

## Estrutura

```
sistema-gestao-vendas/
├── server.js                    sobe o servidor
├── data/                        onde os dados ficam salvos
│   ├── produtos.json
│   └── pedidos.json
├── src/
│   ├── app.js                   configuração do Express
│   ├── config.js                caminhos, porta e URL da ViaCEP
│   ├── erros.js                 erros próprios do sistema
│   ├── seed.js                  carga inicial de dados
│   ├── models/                  as classes do sistema
│   │   ├── Produto.js
│   │   ├── ProdutoPerecivel.js
│   │   ├── ProdutoDigital.js
│   │   ├── ItemPedido.js
│   │   ├── Pedido.js
│   │   └── criarProduto.js
│   ├── repositories/            leitura e gravação dos arquivos JSON
│   ├── services/                regras de negócio e consulta de CEP
│   ├── routes/                  rotas da API
│   └── utils/validadores.js     validações de preço, quantidade, CEP etc.
├── cli/index.js                 menu do terminal
├── public/                      front-end servido pelo Express
└── tests/                       testes automatizados
```

A ideia da divisão é que cada parte só converse com a de baixo:

```
navegador ou terminal -> rotas / CLI -> services -> models -> repositories -> arquivos JSON
```

Foi assim que consegui usar as mesmas regras de negócio na API e na CLI sem
repetir código.

## POO

As classes ficam em `src/models`.

```
Produto
 ├── ProdutoPerecivel
 └── ProdutoDigital

Pedido -> ItemPedido
```

**Encapsulamento.** Os atributos são campos privados (`#preco`, `#estoque`) e só
podem ser alterados pelos setters, que validam antes de gravar. Assim um preço
negativo nunca chega ao arquivo JSON:

```js
set preco(valor) {
  this.#preco = validarPreco(valor);
}
```

**Herança.** `ProdutoPerecivel` e `ProdutoDigital` estendem `Produto` e chamam
`super()` no construtor. O perecível acrescenta a validade, o digital acrescenta
a URL de download e a taxa da plataforma.

**Polimorfismo.** O método `calcularPrecoFinal()` existe nas três classes com
regras diferentes. Usando um produto de R$ 100,00 em cada caso:

| Classe | Regra | Resultado |
| --- | --- | --- |
| `Produto` com 10% de desconto | tira o desconto do produto | R$ 90,00 |
| `ProdutoPerecivel` vencendo em 120 dias | não muda nada | R$ 100,00 |
| `ProdutoPerecivel` vencendo em 2 dias | 30% a mais de desconto | R$ 70,00 |
| `ProdutoDigital` com taxa de 10% | soma a taxa da plataforma | R$ 110,00 |

O mesmo acontece com `descrever()` e `temEstoquePara()`. Quem usa não precisa
saber o tipo, como na listagem da CLI:

```js
for (const produto of produtos) {
  console.log(`#${produto.id} ${produto.descrever()}`);
}
```

A função `criarProduto()` é a única parte do sistema que conhece as três classes.
Ela olha o campo `tipo` do JSON e monta o objeto certo.

## Validações

Ficam em `src/utils/validadores.js` e são usadas pela API, pela CLI e pelos testes.

* **preço**: número maior que zero, aceita `19.90` e `19,90`
* **quantidade**: número inteiro maior que zero
* **estoque**: número inteiro maior ou igual a zero
* **desconto**: número entre 0 e 100
* **CEP**: 8 dígitos depois de tirar a máscara, e recusa sequências como `00000000`
* **validade**: formato AAAA-MM-DD e data que existe no calendário
* **categoria**: precisa estar na lista de categorias aceitas

Também tem as regras de negócio: não pode repetir o nome de um produto, o pedido
não fecha sem itens nem sem endereço, não vende mais do que tem em estoque e
produto vencido não pode ser vendido.

## Operações assíncronas

A consulta de CEP fica em `src/services/cepService.js`, com `async/await` e
`try/catch`. Se der erro de rede ou o CEP não existir, o serviço lança um erro
próprio e a API devolve o status certo (400, 404 ou 502).

No fechamento do pedido eu uso `Promise.all`, porque buscar o catálogo e
consultar o CEP não dependem um do outro:

```js
const [produtos, endereco] = await Promise.all([
  this.produtoService.listar(),
  buscarCep(dados.cep)
]);
```

A leitura e a gravação dos arquivos usam `fs/promises`, então tudo na camada de
dados também é assíncrono.

## API

Base: `http://localhost:3000/api`

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/produtos` | lista o catálogo, aceita `?termo=`, `?categoria=` e `?tipo=` |
| GET | `/produtos/:id` | um produto |
| POST | `/produtos` | cadastra |
| PUT | `/produtos/:id` | atualiza |
| DELETE | `/produtos/:id` | exclui |
| GET | `/pedidos` | histórico de pedidos |
| POST | `/pedidos` | fecha um pedido e salva no JSON |
| PATCH | `/pedidos/:id/cancelar` | cancela |
| GET | `/cep/:cep` | consulta o endereço na ViaCEP |
| GET | `/relatorios/media-precos` | média, soma, menor e maior preço |
| GET | `/relatorios/media-por-categoria` | média por categoria |
| GET | `/relatorios/dashboard` | faturamento, ticket médio e ranking |

Exemplo de pedido:

```bash
curl -X POST http://localhost:3000/api/pedidos \
  -H "Content-Type: application/json" \
  -d '{"cliente":"Maria Souza","cep":"01001-000","numero":"100","desconto":10,
       "itens":[{"produtoId":1,"quantidade":2}]}'
```

Quando algo dá errado a resposta vem assim:

```json
{ "erro": "O preço deve ser maior que zero." }
```

## CLI

```bash
npm run cli
```

```
  1. Cadastrar novo produto
  2. Listar produtos cadastrados
  3. Calcular média de preços
  4. Registrar pedido
  5. Listar pedidos salvos
  6. Resumo de vendas
  0. Sair
```

As opções 1 a 4 são as que o enunciado pede. A CLI usa os mesmos serviços da API,
então uma coisa cadastrada no terminal aparece no navegador na hora.

## Front-end

Continua sendo HTML, CSS e JavaScript puro, mas agora é servido pelo próprio
Express e dividido em módulos. Como usa `import`/`export` e chama a API, precisa
ser aberto pelo endereço `http://localhost:3000`, e não com duplo clique no
arquivo.

São cinco abas: catálogo com busca e filtro, carrinho com consulta de CEP e
fechamento do pedido, histórico de pedidos, cadastro de produtos e um dashboard
com os números das vendas.

## Testes

```bash
npm test
```

São 30 testes usando o `node:test`, que já vem com o Node:

* `validadores.test.js`: preço, quantidade, estoque, desconto, CEP, data e categoria
* `produtos.test.js`: herança, polimorfismo, encapsulamento e controle de estoque
* `pedidos.test.js`: cálculo do pedido, gravação no JSON, baixa de estoque e cancelamento
* `api.test.js`: rotas da API, incluindo os erros 400 e 404

Os testes usam pastas temporárias e uma função falsa no lugar da consulta de CEP,
então não mexem em `data/` e não dependem da internet.

## Funcionalidades extras

Além do que foi pedido, coloquei:

* desconto automático nos perecíveis conforme a validade chega perto (5% a 15 dias,
  15% a 7 dias e 30% a 3 dias), e produto vencido fica bloqueado para venda
* produtos digitais, que não têm estoque e pagam taxa da plataforma
* carrinho de compras no front, com controle de quantidade
* cadastro, edição e exclusão de produtos pela web
* dashboard com faturamento, ticket médio, produto mais vendido e gráfico por categoria
* cancelamento de pedido, que tira a venda dos relatórios

## Onde está cada item da atividade

| Item | Onde |
| --- | --- |
| Projeto Node.js | `package.json`, `server.js` |
| Cadastrar produtos via terminal | `cli/index.js`, opção 1 |
| Listar produtos | `cli/index.js`, opção 2 |
| Média de preços | `cli/index.js` opção 3 e `produtoService.calcularMediaDePrecos()` |
| Salvar pedidos em JSON | `cli/index.js` opção 4 e `PedidoRepository` |
| Classes com herança e polimorfismo | `src/models/` |
| Validação de preço, quantidade e CEP | `src/utils/validadores.js` |
| Promises e async/await com a API de CEP | `src/services/cepService.js` e `pedidoService.criar()` |
| Front-end integrado ao back-end | `public/js/api.js` consumindo `src/routes/` |

## Tecnologias

Node.js, Express, JavaScript ES2022 (classes e módulos), `fs/promises`,
`readline/promises`, `node:test`, API ViaCEP, HTML e CSS.
