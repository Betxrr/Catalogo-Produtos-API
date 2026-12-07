import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="app-shell">
      <header class="header">
        <div class="header-inner">
          <a class="brand" routerLink="/produtos" aria-label="Catálogo de Produtos - início">
            <span class="brand-mark" aria-hidden="true">C</span>
            <span class="brand-name">Catálogo<span>.</span></span>
          </a>

          <nav aria-label="Navegação principal">
            <a class="nav-link" routerLink="/produtos" routerLinkActive="active"
               [routerLinkActiveOptions]="{ exact: true }" ariaCurrentWhenActive="page">
              Produtos
            </a>
          </nav>
        </div>
      </header>

      <main id="conteudo" class="main">
        <router-outlet />
      </main>

      <footer class="footer">
        <div class="footer-inner">
          <span>Catálogo de Produtos</span>
          <span>Uma base para crescer com o seu negócio.</span>
        </div>
      </footer>
    </div>
  `,
  styleUrl: './app.component.css'
})
export class AppComponent {}
