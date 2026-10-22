import { Component, OnInit } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Produto } from '../../models/produto.model';
import { ProdutoService } from '../../services/produto.service';

@Component({
  selector: 'app-lista-produtos',
  imports: [CurrencyPipe],
  templateUrl: './lista-produtos.component.html',
  styleUrl: './lista-produtos.component.css'
})
export class ListaProdutosComponent implements OnInit {
  produtos: Produto[] = [];
  mensagemErro = '';

  constructor(private produtoService: ProdutoService) {}

  ngOnInit(): void {
    this.carregarProdutos();
  }

  carregarProdutos(): void {
    this.produtoService.listarProdutos().subscribe({
      next: (produtos) => (this.produtos = produtos),
      error: () => (this.mensagemErro = 'Não foi possível carregar os produtos. A API está rodando?')
    });
  }
}
