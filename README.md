# Catálogo de Produtos

Este repositório foi organizado em duas partes:

- backend/: API em Node.js + Express + TypeScript
- frontend/: aplicação web em Angular

## Estrutura

```text
Catalogo-Produtos-API/
├── backend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   └── .env
├── frontend/
│   ├── src/
│   ├── angular.json
│   ├── package.json
│   └── tsconfig.json
├── README.md
├── LICENSE
└── .vscode/
```

## Backend

O backend continua responsável pela API, regras de negócio e acesso aos dados. Ele roda em:

```bash
cd backend
npm install
npm run dev
```

A API fica em `http://localhost:3000` e oferece estas rotas:

- `GET /api/produtos`
- `GET /api/produtos/:id`
- `POST /api/produtos`
- `GET /api/products` e `GET /api/products/:id`
- `POST /api/products`
- `PUT /api/products/:id`
- `DELETE /api/products/:id`

As rotas em português usam os campos `nome`, `preco`, `categoria` e `estoque`;
as rotas em inglês usam `name`, `price`, `category` e `stock`. O arquivo
`backend/.env.example` mostra como usar dados em memória (`USE_MOCK=true`) ou
configurar o SQL Server. As rotas, a validação e o acesso aos dados estão
explicados em [backend/src/modules/products/README.md](backend/src/modules/products/README.md).

## Frontend

O frontend foi separado para consumir a API em um ambiente próprio, em Angular. Para rodar:

```bash
cd frontend
npm install
npm start
```

A aplicação web fica em `http://localhost:4200` (porta padrão do Angular).

O frontend usa o componente principal como layout compartilhado: cabeçalho, navegação,
área de conteúdo com `router-outlet` e rodapé. A rota `/produtos` exibe a listagem
conectada à API; a rota inicial redireciona para ela. Novas telas podem ser adicionadas
em `frontend/src/app/app.routes.ts` sem alterar a estrutura do layout. A listagem
mostra estados de carregamento, catálogo vazio e erro, com opção de tentar novamente.
O HTML de cada componente fica no próprio arquivo TypeScript, enquanto o CSS
fica separado. Na listagem, a interface `Produto` e a chamada HTTP também ficam
no componente, para que o fluxo possa ser acompanhado em um só lugar.

## Observação

A separação foi feita para manter o backend e o frontend independentes, permitindo desenvolvimento, build e deployment separados sem misturar dependências e configurações.
