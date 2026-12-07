import path from 'node:path';
import cors from 'cors';
import express from 'express';
import { productRoutes } from '../modules/products/product.routes';

// Cria a aplicação Express e registra os módulos da API.
export function createApp() {
    const app = express();

    app.use(cors());

    // Habilita o recebimento de JSON no corpo das requisições.
    app.use(express.json());

    // Serve a vitrine estática usada para testar a API no navegador.
    app.use(express.static(path.resolve(__dirname, '../../public')));

    // Todas as rotas registradas recebem o prefixo /api.
    app.use('/api', productRoutes);

    return app;
}
