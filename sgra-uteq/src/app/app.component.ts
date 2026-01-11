import { Component, inject, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

import { LayoutComponent } from './shared/components/layout/layout.component';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, LayoutComponent],
  template: `
    @if (mostrarLayout()) {
      <app-layout>
        <router-outlet></router-outlet>
      </app-layout>
    } @else {
      <router-outlet></router-outlet>
    }
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
    }
  `]
})
export class AppComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);

  title = 'SGRA - Sistema de Gestión de Refuerzo Académico';
  
  isLoginPage = false;

  mostrarLayout = computed(() => {
    return this.authService.isAuthenticated() && !this.isLoginPage;
  });

  ngOnInit(): void {
    // Escuchar cambios de ruta para determinar si estamos en login
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.isLoginPage = event.url === '/login' || event.url === '/';
    });

    // Verificar estado inicial
    this.isLoginPage = this.router.url === '/login' || this.router.url === '/';
  }
}
