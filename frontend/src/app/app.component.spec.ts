import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AppComponent } from './app.component';
import { routes } from './app.routes';

describe('AppComponent', () => {
  const urlApi = 'http://localhost:3000/api/produtos';
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter(routes)]
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('redireciona para produtos e apresenta carregamento e itens no layout', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    await TestBed.inject(Router).navigateByUrl('/');
    fixture.detectChanges();
    const elemento = fixture.nativeElement as HTMLElement;

    expect(TestBed.inject(Router).url).toBe('/produtos');
    expect(elemento.querySelector('nav a')?.getAttribute('aria-current')).toBe('page');
    expect(elemento.querySelector('[role="status"]')?.textContent).toContain('Carregando');
    expect(elemento.textContent).not.toContain('Nenhum produto cadastrado');

    const requisicao = http.expectOne(urlApi);
    expect(requisicao.request.method).toBe('GET');
    requisicao.flush([
      { id: 1, nome: 'Teclado', preco: 99.9, categoria: 'Periféricos', estoque: 5 }
    ]);
    fixture.detectChanges();

    expect(elemento.querySelector('h1')?.textContent).toContain('Catálogo de Produtos');
    expect(elemento.querySelector('.card')?.textContent).toContain('Teclado');
    expect(elemento.querySelector('.count')?.textContent).toContain('1 produto');
  });

  it('permite tentar novamente após erro e mostra o estado vazio', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    await TestBed.inject(Router).navigateByUrl('/produtos');
    fixture.detectChanges();
    const elemento = fixture.nativeElement as HTMLElement;

    http.expectOne(urlApi).flush('Erro', { status: 500, statusText: 'Erro' });
    fixture.detectChanges();
    expect(elemento.querySelector('[role="alert"]')?.textContent).toContain('Não foi possível');

    elemento.querySelector('button')?.click();
    fixture.detectChanges();
    expect(elemento.querySelector('[role="status"]')?.textContent).toContain('Carregando');
    expect(elemento.querySelector('[role="alert"]')).toBeNull();

    http.expectOne(urlApi).flush([]);
    fixture.detectChanges();
    expect(elemento.textContent).toContain('Nenhum produto cadastrado');
  });
});
