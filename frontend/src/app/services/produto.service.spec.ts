import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProdutoService } from './produto.service';
import { Produto } from '../models/produto.model';

describe('ProdutoService', () => {
  let service: ProdutoService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(ProdutoService);
    http = TestBed.inject(HttpTestingController);
  });

  it('deve buscar a lista de produtos na API', () => {
    const esperado: Produto[] = [{ id: 1, nome: 'Teclado', preco: 99.9, categoria: 'Periféricos', estoque: 5 }];

    service.listarProdutos().subscribe((produtos) => expect(produtos).toEqual(esperado));

    const requisicao = http.expectOne('http://localhost:3000/api/produtos');
    expect(requisicao.request.method).toBe('GET');
    requisicao.flush(esperado);
  });
});
