import { Request, Response } from 'express';
import { Product, ProductRepository } from './product.repository';

export class ProductController {
    private readonly products = new ProductRepository();

    listProducts = (_req: Request, res: Response) => this.list(res, false);
    listProductsPortuguese = (_req: Request, res: Response) => this.list(res, true);

    getProductById = (req: Request, res: Response) => this.getById(req, res, false);
    getProductByIdPortuguese = (req: Request, res: Response) => this.getById(req, res, true);

    createProduct = (req: Request, res: Response) => this.create(req, res, false);
    createProductPortuguese = (req: Request, res: Response) => this.create(req, res, true);

    private async list(res: Response, portuguese: boolean): Promise<Response> {
        try {
            const products = await this.products.findAll();
            return res.status(200).json(portuguese ? products.map(toPortugueseProduct) : products);
        } catch (error) {
            return serverError(res, error, 'Erro interno ao buscar produtos.', portuguese);
        }
    }

    private async getById(req: Request, res: Response, portuguese: boolean): Promise<Response> {
        const id = parseProductId(req.params.id);
        if (id === null) {
            return sendError(res, 400, 'ID do produto deve ser um inteiro positivo.', portuguese);
        }

        try {
            const product = await this.products.findById(id);
            if (!product) {
                return sendError(res, 404, 'Produto não encontrado.', portuguese);
            }
            return res.status(200).json(portuguese ? toPortugueseProduct(product) : product);
        } catch (error) {
            return serverError(res, error, 'Erro interno ao buscar produto.', portuguese);
        }
    }

    private async create(req: Request, res: Response, portuguese: boolean): Promise<Response> {
        const productData = validateProduct(req.body, portuguese);
        if (typeof productData === 'string') {
            return sendError(res, 400, productData, portuguese);
        }

        try {
            const product = await this.products.create(productData);
            return res.status(201).json(portuguese ? toPortugueseProduct(product) : product);
        } catch (error) {
            return serverError(res, error, 'Erro interno ao criar produto.', portuguese);
        }
    }

    updateProduct = async (req: Request, res: Response): Promise<Response> => {
        const id = parseProductId(req.params.id);
        if (id === null) {
            return sendError(res, 400, 'ID do produto deve ser um inteiro positivo.');
        }

        const productData = validateProduct(req.body);
        if (typeof productData === 'string') {
            return sendError(res, 400, productData);
        }

        try {
            const product = await this.products.update(id, productData);
            if (!product) {
                return sendError(res, 404, 'Produto não encontrado.');
            }
            return res.status(200).json(product);
        } catch (error) {
            return serverError(res, error, 'Erro interno ao atualizar produto.');
        }
    };

    deleteProduct = async (req: Request, res: Response): Promise<Response> => {
        const id = parseProductId(req.params.id);
        if (id === null) {
            return sendError(res, 400, 'ID do produto deve ser um inteiro positivo.');
        }

        try {
            const deleted = await this.products.remove(id);
            if (!deleted) {
                return sendError(res, 404, 'Produto não encontrado.');
            }
            return res.status(204).send();
        } catch (error) {
            return serverError(res, error, 'Erro interno ao remover produto.');
        }
    };
}

function validateProduct(body: unknown, portuguese = false): Omit<Product, 'id'> | string {
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
        return 'Envie um objeto JSON com os dados do produto.';
    }

    const data = body as Record<string, unknown>;
    const name = portuguese ? data.nome : data.name;
    const price = portuguese ? data.preco : data.price;
    const category = portuguese ? data.categoria : data.category;
    const stock = portuguese ? data.estoque : data.stock;

    if (typeof name !== 'string' || name.trim() === '') {
        return 'Nome do produto é obrigatório.';
    }
    if (typeof price !== 'number' || !Number.isFinite(price) || price <= 0) {
        return 'Preço deve ser um número maior que zero.';
    }
    if (typeof category !== 'string' || category.trim() === '') {
        return 'Categoria do produto é obrigatória.';
    }
    if (typeof stock !== 'number' || !Number.isInteger(stock) || stock < 0) {
        return 'Estoque deve ser um número inteiro maior ou igual a zero.';
    }

    return { name: name.trim(), price, category: category.trim(), stock };
}

function parseProductId(rawId: string | string[] | undefined): number | null {
    if (typeof rawId !== 'string') {
        return null;
    }
    const id = Number(rawId);
    return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function toPortugueseProduct(product: Product) {
    return {
        id: product.id,
        nome: product.name,
        preco: product.price,
        categoria: product.category,
        estoque: product.stock
    };
}

function sendError(res: Response, status: number, message: string, portuguese = false): Response {
    return res.status(status).json(portuguese ? { mensagem: message } : { error: message });
}

function serverError(res: Response, error: unknown, message: string, portuguese = false): Response {
    console.error(message, error);
    return sendError(res, 500, message, portuguese);
}
