import sql from "mssql";
import { connectToDatabase } from "../../config/database";
import { useMock } from "../../config/environment";

export interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  stock: number;
}

// Acessa os produtos no SQL Server ou na lista em memória usada para testes.
export class ProductRepository {
  // Dados temporários usados quando USE_MOCK=true.
  private static products: Product[] = [
    {
      id: 1,
      name: "Placa de Vídeo RX 6600",
      price: 1500.0,
      category: "Hardware",
      stock: 10,
    },
    {
      id: 2,
      name: "Processador AMD Ryzen 5 5600",
      price: 850.0,
      category: "Hardware",
      stock: 15,
    },
    {
      id: 3,
      name: "Teclado Mecânico Akko",
      price: 450.0,
      category: "Periféricos",
      stock: 5,
    },
  ];

  // Lista todos os produtos na fonte de dados ativa.
  async findAll(): Promise<Product[]> {
    // Fonte mockada
    if (useMock) {
      return ProductRepository.products;
    }

    // Consulta SQL
    // Obs: os aliases mantem o retorno no formato esperado pela API.
    const pool = await connectToDatabase();
    const result = await pool
      .request()
      .query<Product>(
        "SELECT id, nome AS name, preco AS price, categoria AS category, estoque AS stock FROM produtos ORDER BY id",
      );

    return result.recordset;
  }

  // Busca um produto; undefined significa que o ID não existe.
  async findById(id: number): Promise<Product | undefined> {
    // Fonte mockada
    if (useMock) {
      return ProductRepository.products.find((product) => product.id === id);
    }

    // Consulta SQL parametrizada
    const pool = await connectToDatabase();
    const result = await pool
      .request()
      .input("id", sql.Int, id)
      .query<Product>(
        "SELECT id, nome AS name, preco AS price, categoria AS category, estoque AS stock FROM produtos WHERE id = @id",
      );
 
    return result.recordset[0];
  }
  // Cria um produto e devolve o registro já com o ID atribuído.
  async create(data: Omit<Product, "id">): Promise<Product> {
    // Inserir no SQL Server
    // Obs: OUTPUT retorna o produto com o ID gerado pelo banco.
    if (!useMock) {
      const pool = await connectToDatabase();
      const result = await pool
        .request()
        .input("name", sql.NVarChar, data.name)
        .input("price", sql.Decimal(10, 2), data.price)
        .input("category", sql.NVarChar, data.category)
        .input("stock", sql.Int, data.stock)
        .query<Product>(
          `INSERT INTO produtos (nome, preco, categoria, estoque)
                     OUTPUT INSERTED.id, INSERTED.nome AS name, INSERTED.preco AS price, INSERTED.categoria AS category, INSERTED.estoque AS stock
                     VALUES (@name, @price, @category, @stock)`,
        );

      const product = result.recordset[0];
      if (!product) {
        throw new Error("O banco não retornou o produto criado.");
      }

      return product;
    }

    // Inserir nos dados mockados
    const newId =
      ProductRepository.products.length > 0
        ? Math.max(...ProductRepository.products.map((product) => product.id)) +
          1
        : 1;

    const newProduct: Product = {
      id: newId,
      ...data,
    };

    ProductRepository.products.push(newProduct);
    return newProduct;
  }

  // Atualiza todos os campos; undefined significa que o ID não existe.
  async update(id: number, data: Omit<Product, "id">): Promise<Product | undefined> {
    if (!useMock) {
      const pool = await connectToDatabase();
      const result = await pool
        .request()
        .input("id", sql.Int, id)
        .input("name", sql.NVarChar, data.name)
        .input("price", sql.Decimal(10, 2), data.price)
        .input("category", sql.NVarChar, data.category)
        .input("stock", sql.Int, data.stock)
        .query<Product>(
          `UPDATE produtos
           SET nome = @name, preco = @price, categoria = @category, estoque = @stock
           OUTPUT INSERTED.id, INSERTED.nome AS name, INSERTED.preco AS price, INSERTED.categoria AS category, INSERTED.estoque AS stock
           WHERE id = @id`,
        );

      return result.recordset[0];
    }

    const productIndex = ProductRepository.products.findIndex((product) => product.id === id);
    if (productIndex === -1) {
      return undefined;
    }

    const updatedProduct: Product = { id, ...data };
    ProductRepository.products[productIndex] = updatedProduct;
    return updatedProduct;
  }

  // Remove o produto e retorna true somente quando encontrou esse ID.
  async remove(id: number): Promise<boolean> {
    if (!useMock) {
      const pool = await connectToDatabase();
      const result = await pool
        .request()
        .input("id", sql.Int, id)
        .query("DELETE FROM produtos OUTPUT DELETED.id WHERE id = @id");

      return result.recordset.length > 0;
    }

    const productIndex = ProductRepository.products.findIndex((product) => product.id === id);
    if (productIndex === -1) {
      return false;
    }

    ProductRepository.products.splice(productIndex, 1);
    return true;
  }
}
