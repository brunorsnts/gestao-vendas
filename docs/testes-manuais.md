# Testes Manuais e Checklist de Validação

Roteiro que usei para testar a API na mão (pelo Swagger em `http://localhost:3000/api-docs`
ou pelo Thunder Client importando o arquivo `thunder-collection_gestao-vendas.json`).

Antes de testar: `npm install` e `npm start`. Os dados de exemplo já vêm na pasta `data/`
(usuário de teste: `bruno@teste.com` / senha `123456`).

Legenda: [ ] = marcar quando o teste passar.

## Login e Usuários

| # | Teste | Como fazer | Resultado esperado | OK? |
| --- | --- | --- | --- | --- |
| 1 | Cadastrar usuário válido | POST `/api/usuarios` com nome, email e senha | 201 e usuário sem o campo senha | [ ] |
| 2 | Nome muito curto | POST com `"nome": "Jo"` | 400 e mensagem de erro | [ ] |
| 3 | E-mail inválido | POST com `"email": "abc"` | 400 e mensagem de erro | [ ] |
| 4 | Senha curta | POST com senha de menos de 6 caracteres | 400 e mensagem de erro | [ ] |
| 5 | E-mail repetido | POST duas vezes com o mesmo email | segunda vez dá 400 | [ ] |
| 6 | Login correto | POST `/api/login` com bruno@teste.com / 123456 | 200 com usuário e token | [ ] |
| 7 | Senha errada | POST `/api/login` com senha errada | 401 | [ ] |
| 8 | Login sem senha | POST `/api/login` só com email | 400 | [ ] |
| 9 | Listar usuários | GET `/api/usuarios` | 200 e nenhum usuário mostra a senha | [ ] |

## Categorias

| # | Teste | Como fazer | Resultado esperado | OK? |
| --- | --- | --- | --- | --- |
| 10 | Listar categorias | GET `/api/categorias` | 200 com as 4 categorias iniciais | [ ] |
| 11 | Criar categoria | POST com `"nome": "Bebidas"` | 201 com id novo | [ ] |
| 12 | Nome repetido | POST de novo com "bebidas" (minúsculo) | 400 | [ ] |
| 13 | Nome muito curto | POST com `"nome": "B"` | 400 | [ ] |
| 14 | Atualizar categoria | PUT `/api/categorias/5` mudando a descrição | 200 | [ ] |
| 15 | Excluir categoria em uso | DELETE `/api/categorias/1` (tem produtos) | 400 avisando que tem produtos | [ ] |
| 16 | Excluir categoria vazia | DELETE na categoria criada no teste 11 | 200 | [ ] |
| 17 | Id inexistente | GET/PUT/DELETE `/api/categorias/99` | 404 | [ ] |

## Produtos

| # | Teste | Como fazer | Resultado esperado | OK? |
| --- | --- | --- | --- | --- |
| 18 | Listar produtos | GET `/api/produtos` | 200, cada produto vem com `categoria` (nome) e `precoFinal` | [ ] |
| 19 | Paginação | GET `/api/produtos?pagina=2&limite=3` | 200 com pagina, limite, total, totalPaginas e 3 produtos | [ ] |
| 20 | Paginação inválida | GET `/api/produtos?pagina=0` | 400 | [ ] |
| 21 | Filtro por categoria | GET `/api/produtos?categoriaId=2` | 200 só com produtos de Limpeza | [ ] |
| 22 | Filtro por nome | GET `/api/produtos?nome=arroz` | 200 só com o Arroz | [ ] |
| 23 | Criar produto | POST com nome, preco e categoriaId | 201 | [ ] |
| 24 | Sem campos obrigatórios | POST só com `"nome": "Teste"` | 400 | [ ] |
| 25 | Preço zero ou negativo | POST com `"preco": 0` | 400 | [ ] |
| 26 | Categoria inexistente | POST com `"categoriaId": 99` | 400 | [ ] |
| 27 | Estoque quebrado | POST com `"estoque": 2.5` | 400 (tem que ser inteiro) | [ ] |
| 28 | Desconto fora da faixa | POST com `"desconto": 150` | 400 | [ ] |
| 29 | Atualizar parcial | PUT mandando só `"preco": 39.90` | 200 e os outros campos continuam iguais | [ ] |
| 30 | Excluir produto | DELETE `/api/produtos/9` | 200; repetir dá 404 | [ ] |

## Carrinho

| # | Teste | Como fazer | Resultado esperado | OK? |
| --- | --- | --- | --- | --- |
| 31 | Ver carrinho | GET `/api/carrinho/1` | 200 com itens e total | [ ] |
| 32 | Adicionar item | POST `/api/carrinho/1/itens` com produtoId 1 e quantidade 2 | 201 e o total calculado | [ ] |
| 33 | Adicionar de novo soma | repetir o teste 32 | quantidade vira 4 | [ ] |
| 34 | Quantidade inválida | POST com `"quantidade": 0` ou `1.5` | 400 | [ ] |
| 35 | Acima do estoque | POST com quantidade 999 | 400 informando o disponível | [ ] |
| 36 | Mudar quantidade | PUT `/api/carrinho/1/itens/1` com `"quantidade": 3` | 200 | [ ] |
| 37 | Remover item | DELETE `/api/carrinho/1/itens/1` | 200 | [ ] |
| 38 | Usuário inexistente | GET `/api/carrinho/99` | 404 | [ ] |

## Favoritos

| # | Teste | Como fazer | Resultado esperado | OK? |
| --- | --- | --- | --- | --- |
| 39 | Favoritar produto | POST `/api/favoritos` com usuarioId 1 e produtoId 8 | 201 | [ ] |
| 40 | Favoritar repetido | repetir o teste 39 | 400 | [ ] |
| 41 | Listar favoritos | GET `/api/favoritos/1` | 200 com nome e preço do produto | [ ] |
| 42 | Remover favorito | DELETE `/api/favoritos/1/8` | 200; repetir dá 404 | [ ] |

## Pedidos

| # | Teste | Como fazer | Resultado esperado | OK? |
| --- | --- | --- | --- | --- |
| 43 | Pedido com itens no body | POST `/api/pedidos` com cliente e lista de itens | 201, total certo e estoque baixado | [ ] |
| 44 | Pedido usando o carrinho | encher o carrinho e dar POST só com `"usuarioId": 1` | 201 e o carrinho fica vazio | [ ] |
| 45 | Carrinho vazio | POST com usuarioId sem nada no carrinho | 400 | [ ] |
| 46 | itens não é lista | POST com `"itens": "abc"` | 400 | [ ] |
| 47 | Item não é objeto | POST com `"itens": [5]` | 400 | [ ] |
| 48 | Produto inexistente no item | POST com `"produtoId": 99` | 400 | [ ] |
| 49 | Sem estoque | POST pedindo mais que o estoque | 400 | [ ] |
| 50 | Cliente muito curto | POST com `"cliente": "Ju"` | 400 | [ ] |
| 51 | Atualizar status | PATCH `/api/pedidos/1/status` com `"status": "pago"` | 200 | [ ] |
| 52 | Status inválido | PATCH com `"status": "xyz"` | 400 listando os status válidos | [ ] |
| 53 | Pedido finalizado trava | marcar como "entregue" e tentar mudar de novo | 400 | [ ] |
| 54 | Excluir pedido | DELETE `/api/pedidos/1` | 200 e o estoque dos itens volta | [ ] |
| 55 | Pedido inexistente | GET/PATCH/DELETE `/api/pedidos/99` | 404 | [ ] |

## Front-end (testar no navegador)

| # | Teste | Resultado esperado | OK? |
| --- | --- | --- | --- |
| 56 | Catálogo carrega com busca e filtro de categoria funcionando | [ ] |
| 57 | Adicionar ao carrinho, fechar pedido e ver ele na aba Pedidos | [ ] |
| 58 | Cadastrar categoria nova e ela aparecer no select de produtos | [ ] |
| 59 | Tentar excluir categoria com produtos mostra o erro na tela | [ ] |
| 60 | Editar e excluir produto pela tabela | [ ] |
