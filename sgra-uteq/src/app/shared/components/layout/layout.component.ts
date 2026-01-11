import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { AuthService } from '../../../core/services/auth.service';
import { NotificacionService } from '../../../core/services/notificacion.service';

export interface MenuItem {
  icon: string;
  label: string;
  route: string;
}

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatBadgeModule
  ],
  template: `
    <mat-sidenav-container class="sidenav-container">
      <mat-sidenav #sidenav mode="side" [opened]="!isMobile" class="sidenav">
        <div class="sidenav-header">
          <div class="logo">
            <mat-icon>school</mat-icon>
          </div>
          <h2>SGRA</h2>
          <span class="subtitle">UTEQ</span>
        </div>

        <mat-nav-list>
          @for (item of menuItems; track item.route) {
            <a mat-list-item [routerLink]="item.route" routerLinkActive="active">
              <mat-icon matListItemIcon>{{ item.icon }}</mat-icon>
              <span matListItemTitle>{{ item.label }}</span>
            </a>
          }
        </mat-nav-list>

        <div class="sidenav-footer">
          <button mat-button color="warn" (click)="logout()">
            <mat-icon>logout</mat-icon>
            Cerrar Sesión
          </button>
        </div>
      </mat-sidenav>

      <mat-sidenav-content>
        <mat-toolbar color="primary" class="toolbar">
          <button mat-icon-button (click)="sidenav.toggle()" class="menu-button">
            <mat-icon>menu</mat-icon>
          </button>
          
          <span class="toolbar-title">{{ title }}</span>
          
          <span class="spacer"></span>

          <button mat-icon-button [matMenuTriggerFor]="notifMenu" 
                  [matBadge]="notificacionesNoLeidas" 
                  [matBadgeHidden]="notificacionesNoLeidas === 0"
                  matBadgeColor="accent">
            <mat-icon>notifications</mat-icon>
          </button>
          
          <mat-menu #notifMenu="matMenu">
            <div class="notif-header">
              <strong>Notificaciones</strong>
            </div>
            @if (notificacionesNoLeidas === 0) {
              <div class="notif-empty">No hay notificaciones nuevas</div>
            } @else {
              <button mat-menu-item>
                <mat-icon>info</mat-icon>
                <span>{{ notificacionesNoLeidas }} notificaciones nuevas</span>
              </button>
            }
          </mat-menu>

          <button mat-icon-button [matMenuTriggerFor]="userMenu">
            <mat-icon>account_circle</mat-icon>
          </button>
          
          <mat-menu #userMenu="matMenu">
            <div class="user-info">
              <strong>{{ userName }}</strong>
              <span>{{ userRole }}</span>
            </div>
            <mat-divider></mat-divider>
            <button mat-menu-item [routerLink]="[baseRoute, 'preferencias']">
              <mat-icon>settings</mat-icon>
              <span>Preferencias</span>
            </button>
            <button mat-menu-item (click)="logout()">
              <mat-icon>logout</mat-icon>
              <span>Cerrar Sesión</span>
            </button>
          </mat-menu>
        </mat-toolbar>

        <main class="main-content">
          <ng-content></ng-content>
        </main>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .sidenav-container {
      height: 100vh;
    }

    .sidenav {
      width: 260px;
      background: linear-gradient(180deg, #006633 0%, #004d26 100%);
    }

    .sidenav-header {
      padding: 24px;
      text-align: center;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }

    .sidenav-header .logo {
      width: 60px;
      height: 60px;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 12px;
      border: 2px solid #C9A227;
    }

    .sidenav-header .logo mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      color: #C9A227;
    }

    .sidenav-header h2 {
      margin: 0;
      color: white;
      font-size: 24px;
      font-weight: 700;
    }

    .sidenav-header .subtitle {
      color: #C9A227;
      font-size: 12px;
      font-weight: 600;
    }

    mat-nav-list {
      padding-top: 16px;
    }

    mat-nav-list a {
      color: rgba(255, 255, 255, 0.85);
      margin: 4px 12px;
      border-radius: 8px;
    }

    mat-nav-list a:hover {
      background: rgba(201, 162, 39, 0.2);
    }

    mat-nav-list a.active {
      background: rgba(201, 162, 39, 0.3);
      color: white;
      border-left: 3px solid #C9A227;
    }

    mat-nav-list a mat-icon {
      color: inherit;
    }

    .sidenav-footer {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      padding: 16px;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
    }

    .sidenav-footer button {
      width: 100%;
      color: rgba(255, 255, 255, 0.8);
    }

    .toolbar {
      position: sticky;
      top: 0;
      z-index: 100;
      background: #006633 !important;
      color: white !important;
    }

    .toolbar mat-icon {
      color: white;
    }

    .toolbar button {
      color: white;
    }

    .toolbar-title {
      margin-left: 8px;
      font-weight: 500;
      color: white;
    }

    .spacer {
      flex: 1;
    }

    .menu-button {
      margin-right: 8px;
    }

    .main-content {
      min-height: calc(100vh - 64px);
      background: #f8f9fa;
    }

    .user-info {
      padding: 16px;
      display: flex;
      flex-direction: column;
    }

    .user-info strong {
      font-size: 14px;
    }

    .user-info span {
      font-size: 12px;
      color: #6c757d;
      text-transform: capitalize;
    }

    .notif-header {
      padding: 12px 16px;
      border-bottom: 1px solid #eee;
    }

    .notif-empty {
      padding: 16px;
      color: #6c757d;
      text-align: center;
    }

    @media (max-width: 768px) {
      .sidenav {
        width: 100%;
        max-width: 280px;
      }
    }
  `]
})
export class LayoutComponent {
  @Input() title = 'SGRA';
  @Input() menuItems: MenuItem[] = [];
  @Input() baseRoute = '';

  isMobile = window.innerWidth < 768;
  
  get userName(): string {
    return this.authService.userName();
  }

  get userRole(): string {
    return this.authService.userRole() || '';
  }

  get notificacionesNoLeidas(): number {
    const user = this.authService.getUser();
    return user ? this.notificacionService.getNoLeidas(user.id) : 0;
  }

  constructor(
    private authService: AuthService,
    private notificacionService: NotificacionService
  ) {
    window.addEventListener('resize', () => {
      this.isMobile = window.innerWidth < 768;
    });
  }

  logout(): void {
    this.authService.logout();
  }
}
