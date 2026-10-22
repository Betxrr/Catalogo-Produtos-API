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

A API fica em `http://localhost:3000` e as rotas principais ficam no padrão:

- `GET /api/produtos`
- `GET /api/produtos/:id`
- `POST /api/produtos`
- `PUT /api/produtos/:id`
- `DELETE /api/produtos/:id`

## Frontend

O frontend foi separado para consumir a API em um ambiente próprio, em Angular. Para rodar:

```bash
cd frontend
npm install
npm start
```

A aplicação web fica em `http://localhost:4200` (porta padrão do Angular).

## Observação

A separação foi feita para manter o backend e o frontend independentes, permitindo desenvolvimento, build e deployment separados sem misturar dependências e configurações.
