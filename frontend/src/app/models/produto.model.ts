// Espelha o formato que a API devolve em /api/produtos.
export interface Produto {
  id: number;
  nome: string;
  preco: number;
  categoria: string;
  estoque: number;
}
