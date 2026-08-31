module.exports = {
  openapi: '3.0.0',
  info: {
    title: 'API - Sistema de Gestão de Vendas',
    version: '4.0.0',
    description:
      'API REST do sistema de gestão de vendas. Tem CRUD de categorias, produtos, usuários, carrinho, favoritos e pedidos, com os dados salvos em arquivos JSON.'
  },
  servers: [{ url: 'http://localhost:3000' }],
  tags: [
    { name: 'Categorias' },
    { name: 'Produtos' },
    { name: 'Usuários' },
    { name: 'Login' },
    { name: 'Carrinho' },
    { name: 'Favoritos' },
    { name: 'Pedidos' },
    { name: 'CEP' }
  ],
  paths: {
    '/api/categorias': {
      get: {
        tags: ['Categorias'],
        summary: 'Lista todas as categorias',
        responses: {
          200: {
            description: 'Lista de categorias',
            content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Categoria' } } } }
          }
        }
      },
      post: {
        tags: ['Categorias'],
        summary: 'Cadastra uma categoria',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CategoriaInput' } } }
        },
        responses: {
          201: { description: 'Categoria criada', content: { 'application/json': { schema: { $ref: '#/components/schemas/Categoria' } } } },
          400: { description: 'Dados inválidos ou nome repetido', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      }
    },
    '/api/categorias/{id}': {
      get: {
        tags: ['Categorias'],
        summary: 'Busca uma categoria pelo id',
        parameters: [{ $ref: '#/components/parameters/Id' }],
        responses: {
          200: { description: 'Categoria encontrada', content: { 'application/json': { schema: { $ref: '#/components/schemas/Categoria' } } } },
          404: { description: 'Não encontrada', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      },
      put: {
        tags: ['Categorias'],
        summary: 'Atualiza uma categoria',
        parameters: [{ $ref: '#/components/parameters/Id' }],
        requestBody: {
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CategoriaInput' } } }
        },
        responses: {
          200: { description: 'Categoria atualizada', content: { 'application/json': { schema: { $ref: '#/components/schemas/Categoria' } } } },
          400: { description: 'Dados inválidos', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } },
          404: { description: 'Não encontrada', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      },
      delete: {
        tags: ['Categorias'],
        summary: 'Exclui uma categoria (só se não tiver produtos nela)',
        parameters: [{ $ref: '#/components/parameters/Id' }],
        responses: {
          200: { description: 'Categoria removida', content: { 'application/json': { schema: { $ref: '#/components/schemas/Mensagem' } } } },
          400: { description: 'Categoria ainda tem produtos', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } },
          404: { description: 'Não encontrada', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      }
    },
    '/api/categorias/{id}/produtos': {
      get: {
        tags: ['Categorias'],
        summary: 'Lista os produtos de uma categoria',
        parameters: [{ $ref: '#/components/parameters/Id' }],
        responses: {
          200: { description: 'Produtos da categoria', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Produto' } } } } },
          404: { description: 'Categoria não encontrada', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      }
    },
    '/api/produtos': {
      get: {
        tags: ['Produtos'],
        summary: 'Lista os produtos (com filtros e paginação opcionais)',
        parameters: [
          { name: 'nome', in: 'query', schema: { type: 'string' }, description: 'Filtra pelo nome' },
          { name: 'categoriaId', in: 'query', schema: { type: 'integer' }, description: 'Filtra pela categoria' },
          { name: 'pagina', in: 'query', schema: { type: 'integer' }, description: 'Número da página (ativa a paginação)' },
          { name: 'limite', in: 'query', schema: { type: 'integer' }, description: 'Itens por página (padrão 5)' }
        ],
        responses: {
          200: {
            description: 'Sem paginação retorna um array, com paginação retorna um objeto com os totais',
            content: {
              'application/json': {
                schema: {
                  oneOf: [
                    { type: 'array', items: { $ref: '#/components/schemas/Produto' } },
                    { $ref: '#/components/schemas/ProdutosPaginados' }
                  ]
                }
              }
            }
          },
          400: { description: 'Paginação inválida', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      },
      post: {
        tags: ['Produtos'],
        summary: 'Cadastra um produto',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ProdutoInput' } } }
        },
        responses: {
          201: { description: 'Produto criado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Produto' } } } },
          400: { description: 'Dados inválidos ou categoria inexistente', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      }
    },
    '/api/produtos/{id}': {
      get: {
        tags: ['Produtos'],
        summary: 'Busca um produto pelo id',
        parameters: [{ $ref: '#/components/parameters/Id' }],
        responses: {
          200: { description: 'Produto encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Produto' } } } },
          404: { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      },
      put: {
        tags: ['Produtos'],
        summary: 'Atualiza um produto (pode mandar só os campos que quer mudar)',
        parameters: [{ $ref: '#/components/parameters/Id' }],
        requestBody: {
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ProdutoInput' } } }
        },
        responses: {
          200: { description: 'Produto atualizado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Produto' } } } },
          400: { description: 'Dados inválidos', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } },
          404: { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      },
      delete: {
        tags: ['Produtos'],
        summary: 'Exclui um produto',
        parameters: [{ $ref: '#/components/parameters/Id' }],
        responses: {
          200: { description: 'Produto removido', content: { 'application/json': { schema: { $ref: '#/components/schemas/Mensagem' } } } },
          404: { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      }
    },
    '/api/usuarios': {
      get: {
        tags: ['Usuários'],
        summary: 'Lista os usuários (sem a senha)',
        responses: {
          200: { description: 'Lista de usuários', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Usuario' } } } } }
        }
      },
      post: {
        tags: ['Usuários'],
        summary: 'Cadastra um usuário',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/UsuarioInput' } } }
        },
        responses: {
          201: { description: 'Usuário criado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Usuario' } } } },
          400: { description: 'Dados inválidos ou e-mail repetido', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      }
    },
    '/api/usuarios/{id}': {
      get: {
        tags: ['Usuários'],
        summary: 'Busca um usuário pelo id',
        parameters: [{ $ref: '#/components/parameters/Id' }],
        responses: {
          200: { description: 'Usuário encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Usuario' } } } },
          404: { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      },
      put: {
        tags: ['Usuários'],
        summary: 'Atualiza um usuário',
        parameters: [{ $ref: '#/components/parameters/Id' }],
        requestBody: {
          content: { 'application/json': { schema: { $ref: '#/components/schemas/UsuarioInput' } } }
        },
        responses: {
          200: { description: 'Usuário atualizado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Usuario' } } } },
          400: { description: 'Dados inválidos', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } },
          404: { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      },
      delete: {
        tags: ['Usuários'],
        summary: 'Exclui um usuário',
        parameters: [{ $ref: '#/components/parameters/Id' }],
        responses: {
          200: { description: 'Usuário removido', content: { 'application/json': { schema: { $ref: '#/components/schemas/Mensagem' } } } },
          404: { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      }
    },
    '/api/login': {
      post: {
        tags: ['Login'],
        summary: 'Faz login com e-mail e senha',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginInput' } } }
        },
        responses: {
          200: { description: 'Login ok', content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginResposta' } } } },
          400: { description: 'Faltou e-mail ou senha', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } },
          401: { description: 'E-mail ou senha incorretos', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      }
    },
    '/api/carrinho/{usuarioId}': {
      get: {
        tags: ['Carrinho'],
        summary: 'Mostra o carrinho do usuário',
        parameters: [{ $ref: '#/components/parameters/UsuarioId' }],
        responses: {
          200: { description: 'Carrinho com itens e total', content: { 'application/json': { schema: { $ref: '#/components/schemas/Carrinho' } } } },
          404: { description: 'Usuário não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      },
      delete: {
        tags: ['Carrinho'],
        summary: 'Esvazia o carrinho do usuário',
        parameters: [{ $ref: '#/components/parameters/UsuarioId' }],
        responses: {
          200: { description: 'Carrinho esvaziado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Mensagem' } } } },
          404: { description: 'Usuário não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      }
    },
    '/api/carrinho/{usuarioId}/itens': {
      post: {
        tags: ['Carrinho'],
        summary: 'Adiciona um produto ao carrinho',
        parameters: [{ $ref: '#/components/parameters/UsuarioId' }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ItemCarrinhoInput' } } }
        },
        responses: {
          201: { description: 'Item adicionado, retorna o carrinho', content: { 'application/json': { schema: { $ref: '#/components/schemas/Carrinho' } } } },
          400: { description: 'Produto inexistente, quantidade inválida ou sem estoque', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } },
          404: { description: 'Usuário não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      }
    },
    '/api/carrinho/{usuarioId}/itens/{produtoId}': {
      put: {
        tags: ['Carrinho'],
        summary: 'Muda a quantidade de um item do carrinho',
        parameters: [{ $ref: '#/components/parameters/UsuarioId' }, { $ref: '#/components/parameters/ProdutoId' }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', properties: { quantidade: { type: 'integer', example: 3 } }, required: ['quantidade'] } } }
        },
        responses: {
          200: { description: 'Quantidade atualizada', content: { 'application/json': { schema: { $ref: '#/components/schemas/Carrinho' } } } },
          400: { description: 'Quantidade inválida ou sem estoque', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } },
          404: { description: 'Usuário ou item não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      },
      delete: {
        tags: ['Carrinho'],
        summary: 'Remove um item do carrinho',
        parameters: [{ $ref: '#/components/parameters/UsuarioId' }, { $ref: '#/components/parameters/ProdutoId' }],
        responses: {
          200: { description: 'Item removido', content: { 'application/json': { schema: { $ref: '#/components/schemas/Carrinho' } } } },
          404: { description: 'Usuário ou item não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      }
    },
    '/api/favoritos': {
      post: {
        tags: ['Favoritos'],
        summary: 'Adiciona um produto aos favoritos do usuário',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/FavoritoInput' } } }
        },
        responses: {
          201: { description: 'Favorito criado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Favorito' } } } },
          400: { description: 'Usuário/produto inexistente ou já favoritado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      }
    },
    '/api/favoritos/{usuarioId}': {
      get: {
        tags: ['Favoritos'],
        summary: 'Lista os favoritos do usuário',
        parameters: [{ $ref: '#/components/parameters/UsuarioId' }],
        responses: {
          200: { description: 'Lista de favoritos', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Favorito' } } } } },
          404: { description: 'Usuário não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      }
    },
    '/api/favoritos/{usuarioId}/{produtoId}': {
      delete: {
        tags: ['Favoritos'],
        summary: 'Remove um produto dos favoritos',
        parameters: [{ $ref: '#/components/parameters/UsuarioId' }, { $ref: '#/components/parameters/ProdutoId' }],
        responses: {
          200: { description: 'Favorito removido', content: { 'application/json': { schema: { $ref: '#/components/schemas/Mensagem' } } } },
          404: { description: 'Favorito não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      }
    },
    '/api/pedidos': {
      get: {
        tags: ['Pedidos'],
        summary: 'Lista os pedidos (com paginação opcional)',
        parameters: [
          { name: 'pagina', in: 'query', schema: { type: 'integer' } },
          { name: 'limite', in: 'query', schema: { type: 'integer' } }
        ],
        responses: {
          200: { description: 'Lista de pedidos', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Pedido' } } } } }
        }
      },
      post: {
        tags: ['Pedidos'],
        summary: 'Cria um pedido (baixa o estoque). Sem itens no body, usa o carrinho do usuarioId',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/PedidoInput' } } }
        },
        responses: {
          201: { description: 'Pedido criado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Pedido' } } } },
          400: { description: 'Dados inválidos, produto inexistente ou sem estoque', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      }
    },
    '/api/pedidos/{id}': {
      get: {
        tags: ['Pedidos'],
        summary: 'Busca um pedido pelo id',
        parameters: [{ $ref: '#/components/parameters/Id' }],
        responses: {
          200: { description: 'Pedido encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Pedido' } } } },
          404: { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      },
      put: {
        tags: ['Pedidos'],
        summary: 'Atualiza cliente, endereço ou status do pedido',
        parameters: [{ $ref: '#/components/parameters/Id' }],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  cliente: { type: 'string', example: 'Maria Souza' },
                  endereco: { type: 'string', example: 'Rua Nova, 45' },
                  status: { type: 'string', example: 'pago' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Pedido atualizado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Pedido' } } } },
          400: { description: 'Dados inválidos', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } },
          404: { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      },
      delete: {
        tags: ['Pedidos'],
        summary: 'Exclui um pedido (devolve os itens ao estoque)',
        parameters: [{ $ref: '#/components/parameters/Id' }],
        responses: {
          200: { description: 'Pedido removido', content: { 'application/json': { schema: { $ref: '#/components/schemas/Mensagem' } } } },
          404: { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      }
    },
    '/api/pedidos/{id}/status': {
      patch: {
        tags: ['Pedidos'],
        summary: 'Atualiza só o status do pedido (pedido entregue ou cancelado não muda mais)',
        parameters: [{ $ref: '#/components/parameters/Id' }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  status: { type: 'string', enum: ['pendente', 'pago', 'enviado', 'entregue', 'cancelado'], example: 'pago' }
                },
                required: ['status']
              }
            }
          }
        },
        responses: {
          200: { description: 'Status atualizado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Pedido' } } } },
          400: { description: 'Status inválido ou pedido finalizado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } },
          404: { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      }
    },
    '/api/cep/{cep}': {
      get: {
        tags: ['CEP'],
        summary: 'Consulta um endereço pelo CEP na ViaCEP',
        parameters: [{ name: 'cep', in: 'path', required: true, schema: { type: 'string' }, example: '01001-000' }],
        responses: {
          200: { description: 'Endereço encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Endereco' } } } },
          400: { description: 'CEP inválido', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } },
          404: { description: 'CEP não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } } }
        }
      }
    }
  },
  components: {
    parameters: {
      Id: { name: 'id', in: 'path', required: true, schema: { type: 'integer' }, example: 1 },
      UsuarioId: { name: 'usuarioId', in: 'path', required: true, schema: { type: 'integer' }, example: 1 },
      ProdutoId: { name: 'produtoId', in: 'path', required: true, schema: { type: 'integer' }, example: 1 }
    },
    schemas: {
      Erro: {
        type: 'object',
        properties: { erro: { type: 'string', example: 'Mensagem explicando o que deu errado' } }
      },
      Mensagem: {
        type: 'object',
        properties: { mensagem: { type: 'string', example: 'Operação feita com sucesso' } }
      },
      Categoria: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          nome: { type: 'string', example: 'Alimentos' },
          descricao: { type: 'string', example: 'Produtos alimentícios em geral' }
        }
      },
      CategoriaInput: {
        type: 'object',
        properties: {
          nome: { type: 'string', example: 'Bebidas' },
          descricao: { type: 'string', example: 'Sucos, refrigerantes e água' }
        },
        required: ['nome']
      },
      Produto: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          nome: { type: 'string', example: 'Arroz 5kg' },
          preco: { type: 'number', example: 28.9 },
          categoriaId: { type: 'integer', example: 1 },
          categoria: { type: 'string', example: 'Alimentos' },
          estoque: { type: 'integer', example: 40 },
          desconto: { type: 'number', example: 0 },
          precoFinal: { type: 'number', example: 28.9 }
        }
      },
      ProdutoInput: {
        type: 'object',
        properties: {
          nome: { type: 'string', example: 'Mouse sem fio' },
          preco: { type: 'number', example: 45.9 },
          categoriaId: { type: 'integer', example: 4 },
          estoque: { type: 'integer', example: 10 },
          desconto: { type: 'number', example: 0 }
        },
        required: ['nome', 'preco', 'categoriaId']
      },
      ProdutosPaginados: {
        type: 'object',
        properties: {
          pagina: { type: 'integer', example: 1 },
          limite: { type: 'integer', example: 5 },
          total: { type: 'integer', example: 8 },
          totalPaginas: { type: 'integer', example: 2 },
          produtos: { type: 'array', items: { $ref: '#/components/schemas/Produto' } }
        }
      },
      Usuario: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          nome: { type: 'string', example: 'Bruno' },
          email: { type: 'string', example: 'bruno@teste.com' }
        }
      },
      UsuarioInput: {
        type: 'object',
        properties: {
          nome: { type: 'string', example: 'Bruno' },
          email: { type: 'string', example: 'bruno@teste.com' },
          senha: { type: 'string', example: '123456' }
        },
        required: ['nome', 'email', 'senha']
      },
      LoginInput: {
        type: 'object',
        properties: {
          email: { type: 'string', example: 'bruno@teste.com' },
          senha: { type: 'string', example: '123456' }
        },
        required: ['email', 'senha']
      },
      LoginResposta: {
        type: 'object',
        properties: {
          mensagem: { type: 'string', example: 'Login realizado com sucesso' },
          usuario: { $ref: '#/components/schemas/Usuario' },
          token: { type: 'string', example: 'YnJ1bm9AdGVzdGUuY29tOjE3MjU=' }
        }
      },
      ItemCarrinhoInput: {
        type: 'object',
        properties: {
          produtoId: { type: 'integer', example: 1 },
          quantidade: { type: 'integer', example: 2 }
        },
        required: ['produtoId', 'quantidade']
      },
      Carrinho: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          usuarioId: { type: 'integer', example: 1 },
          itens: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                produtoId: { type: 'integer', example: 1 },
                nome: { type: 'string', example: 'Arroz 5kg' },
                precoUnitario: { type: 'number', example: 28.9 },
                quantidade: { type: 'integer', example: 2 },
                subtotal: { type: 'number', example: 57.8 }
              }
            }
          },
          total: { type: 'number', example: 57.8 }
        }
      },
      FavoritoInput: {
        type: 'object',
        properties: {
          usuarioId: { type: 'integer', example: 1 },
          produtoId: { type: 'integer', example: 8 }
        },
        required: ['usuarioId', 'produtoId']
      },
      Favorito: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          usuarioId: { type: 'integer', example: 1 },
          produtoId: { type: 'integer', example: 8 }
        }
      },
      PedidoInput: {
        type: 'object',
        properties: {
          cliente: { type: 'string', example: 'Maria Souza' },
          endereco: { type: 'string', example: 'Praça da Sé - São Paulo/SP' },
          usuarioId: { type: 'integer', example: 1 },
          itens: {
            type: 'array',
            items: { $ref: '#/components/schemas/ItemCarrinhoInput' }
          }
        }
      },
      Pedido: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          cliente: { type: 'string', example: 'Maria Souza' },
          endereco: { type: 'string', example: 'Praça da Sé - São Paulo/SP' },
          itens: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                produtoId: { type: 'integer', example: 1 },
                nome: { type: 'string', example: 'Arroz 5kg' },
                precoUnitario: { type: 'number', example: 28.9 },
                quantidade: { type: 'integer', example: 2 },
                subtotal: { type: 'number', example: 57.8 }
              }
            }
          },
          total: { type: 'number', example: 57.8 },
          status: { type: 'string', example: 'pendente' },
          data: { type: 'string', example: '2026-08-31T12:00:00.000Z' },
          usuarioId: { type: 'integer', nullable: true, example: 1 }
        }
      },
      Endereco: {
        type: 'object',
        properties: {
          cep: { type: 'string', example: '01001-000' },
          logradouro: { type: 'string', example: 'Praça da Sé' },
          bairro: { type: 'string', example: 'Sé' },
          cidade: { type: 'string', example: 'São Paulo' },
          uf: { type: 'string', example: 'SP' }
        }
      }
    }
  }
};
