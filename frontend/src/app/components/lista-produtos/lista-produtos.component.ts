import { Component, OnInit } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';

interface Produto {
  id: number;
  nome: string;
  preco: number;
  categoria: string;
  estoque: number;
}

@Component({
  selector: 'app-lista-produtos',
  imports: [CurrencyPipe],
  template: `
    <section aria-labelledby="titulo-produtos">
      <div class="page-heading">
        <div>
          <p class="eyebrow">SEU CATÁLOGO</p>
          <h1 id="titulo-produtos">Catálogo de Produtos</h1>
          <p class="description">Acompanhe seus produtos, preços e estoque em um só lugar.</p>
        </div>
      </div>

      <div class="section-heading">
        <div>
          <h2>Produtos</h2>
          <p>Confira os itens disponíveis no seu catálogo.</p>
        </div>
        @if (!carregando && !mensagemErro) {
          <span class="count">{{ produtos.length }} {{ produtos.length === 1 ? 'produto' : 'produtos' }}</span>
        }
      </div>

      @if (carregando) {
        <div class="state" role="status">Carregando produtos...</div>
      } @else if (mensagemErro) {
        <div class="state state-error" role="alert">
          <p>{{ mensagemErro }}</p>
          <button type="button" (click)="carregarProdutos()">Tentar novamente</button>
        </div>
      } @else if (produtos.length === 0) {
        <div class="state">
          <strong>Nenhum produto cadastrado</strong>
          <p>Os produtos aparecerão aqui assim que forem cadastrados.</p>
        </div>
      } @else {
        <div class="lista">
          @for (produto of produtos; track produto.id) {
            <article class="card">
              <span class="category">{{ produto.categoria }}</span>
              <h3>{{ produto.nome }}</h3>
              <p class="stock">Estoque: {{ produto.estoque }} un.</p>
              <div class="card-footer">
                <span>Preço</span>
                <strong class="preco">{{ produto.preco | currency: 'BRL' }}</strong>
              </div>
            </article>
          }
        </div>
      }
    </section>
  `,
  styleUrl: './lista-produtos.component.css'
})
export class ListaProdutosComponent implements OnInit {
  produtos: Produto[] = [];
  mensagemErro = '';
  carregando = false;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.carregarProdutos();
  }

  carregarProdutos(): void {
    this.carregando = true;
    this.mensagemErro = '';
    this.http.get<Produto[]>('http://localhost:3000/api/produtos').subscribe({
      next: (produtos) => {
        this.produtos = produtos;
        this.carregando = false;
      },
      error: () => {
        this.mensagemErro = 'Não foi possível carregar os produtos. Verifique se a API está disponível.';
        this.carregando = false;
      }
    });
  }
}
