# Módulo de Produtos

O caminho de uma requisição é:

1. `product.routes.ts` liga cada endereço à função correspondente.
2. `product.controller.ts` recebe a requisição, valida os dados e prepara a resposta.
3. `product.repository.ts` define o tipo `Product` e lê ou altera os dados no SQL Server ou na memória.

Todos os endereços abaixo começam com `/api`:

| Método | Endereço | Ação |
| --- | --- | --- |
| GET | `/products` | Lista os produtos |
| GET | `/products/:id` | Busca um produto |
| POST | `/products` | Cria um produto |
| PUT | `/products/:id` | Atualiza todos os campos de um produto |
| DELETE | `/products/:id` | Remove um produto |
| GET | `/produtos` | Lista os produtos em português |
| GET | `/produtos/:id` | Busca um produto em português |
| POST | `/produtos` | Cria um produto com campos em português |

As rotas em inglês usam `name`, `price`, `category` e `stock`; as rotas em
português usam `nome`, `preco`, `categoria` e `estoque`. Por exemplo:

```json
{
  "nome": "Teclado",
  "preco": 350,
  "categoria": "Periféricos",
  "estoque": 15
}
```

O nome e a categoria são obrigatórios, o preço deve ser maior que zero e o estoque
deve ser um inteiro maior ou igual a zero. O ID é atribuído automaticamente.

O controller responde com `400` para dados ou ID inválidos, `404` quando o
produto não existe e `500` quando ocorre uma falha interna. Em caso de sucesso,
o cadastro responde `201`, as consultas e a atualização respondem `200` e a
exclusão responde `204` sem corpo. Erros usam `error` nas rotas em inglês e
`mensagem` nas rotas em português.

Com `USE_MOCK=true` no arquivo `.env` do backend, os produtos são mantidos em
memória e são reiniciados quando o servidor reinicia. Caso contrário, o
repositório usa o SQL Server configurado nesse arquivo.

Para verificar o fluxo HTTP com dados em memória, execute `npm test` na pasta
`backend`. O teste não altera o banco de dados.
