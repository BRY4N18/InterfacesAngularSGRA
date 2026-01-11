import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { LayoutComponent, MenuItem } from '../../../shared/components/layout/layout.component';
import { AuthService } from '../../../core/services/auth.service';
import { SolicitudService } from '../../../core/services/solicitud.service';
import { EstadisticasRapidas, SolicitudRefuerzo } from '../../../core/models';

@Component({
  selector: 'app-estudiante-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    LayoutComponent
  ],
  template: `
    <app-layout [title]="'Dashboard Estudiante'" [menuItems]="menuItems" baseRoute="/estudiante">
      <div class="page-container">
        <h1 class="section-title">¡Bienvenido, {{ userName }}!</h1>

        <!-- Estadísticas rápidas (RF24) -->
        <div class="stats-container">
          <div class="stat-card">
            <mat-icon class="stat-icon" style="color: #f39c12">pending_actions</mat-icon>
            <div class="stat-value">{{ estadisticas.solicitudesPendientes }}</div>
            <div class="stat-label">Pendientes</div>
          </div>
          <div class="stat-card">
            <mat-icon class="stat-icon" style="color: #27ae60">check_circle</mat-icon>
            <div class="stat-value">{{ estadisticas.solicitudesAceptadas }}</div>
            <div class="stat-label">Aceptadas</div>
          </div>
          <div class="stat-card">
            <mat-icon class="stat-icon" style="color: #3498db">event_available</mat-icon>
            <div class="stat-value">{{ estadisticas.proximasSesiones }}</div>
            <div class="stat-label">Próximas Sesiones</div>
          </div>
          <div class="stat-card">
            <mat-icon class="stat-icon" style="color: #9b59b6">history</mat-icon>
            <div class="stat-value">{{ estadisticas.solicitudesRealizadas }}</div>
            <div class="stat-label">Realizadas</div>
          </div>
        </div>

        <!-- Acciones rápidas -->
        <div class="quick-actions">
          <mat-card class="action-card" routerLink="/estudiante/nueva-solicitud">
            <mat-icon>add_circle</mat-icon>
            <h3>Nueva Solicitud</h3>
            <p>Solicita una sesión de refuerzo académico</p>
          </mat-card>
          <mat-card class="action-card" routerLink="/estudiante/mis-solicitudes">
            <mat-icon>list_alt</mat-icon>
            <h3>Mis Solicitudes</h3>
            <p>Consulta el estado de tus solicitudes</p>
          </mat-card>
          <mat-card class="action-card" routerLink="/estudiante/historial">
            <mat-icon>history</mat-icon>
            <h3>Historial</h3>
            <p>Revisa tus sesiones anteriores</p>
          </mat-card>
        </div>

        <!-- Próximas sesiones -->
        @if (proximasSesiones.length > 0) {
          <h2 class="section-subtitle">Próximas Sesiones</h2>
          <div class="sessions-list">
            @for (sesion of proximasSesiones; track sesion.id) {
              <mat-card class="session-card">
                <div class="session-info">
                  <div class="session-date">
                    <mat-icon>event</mat-icon>
                    <span>{{ sesion.fechaSolicitada | date:'EEEE, d MMMM':'':'es' }}</span>
                  </div>
                  <div class="session-time">
                    <mat-icon>schedule</mat-icon>
                    <span>{{ sesion.horaInicio }} - {{ sesion.horaFin }}</span>
                  </div>
                </div>
                <div class="session-details">
                  <h4>{{ sesion.asignaturaNombre }}</h4>
                  <p>{{ sesion.tema }}</p>
                  <span class="docente">
                    <mat-icon>person</mat-icon>
                    {{ sesion.docenteNombre }}
                  </span>
                </div>
                <div class="session-badges">
                  <span class="badge badge-{{ sesion.estado }}">{{ sesion.estado | titlecase }}</span>
                  <span class="badge" [class.badge-presencial]="sesion.modalidad === 'presencial'" 
                        [class.badge-virtual]="sesion.modalidad === 'virtual'">
                    {{ sesion.modalidad | titlecase }}
                  </span>
                </div>
              </mat-card>
            }
          </div>
        }
      </div>
    </app-layout>
  `,
  styles: [`
    .section-subtitle {
      font-size: 20px;
      font-weight: 500;
      color: #2c3e50;
      margin: 32px 0 16px;
    }

    .quick-actions {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }

    .action-card {
      padding: 24px;
      cursor: pointer;
      transition: all 0.3s ease;
      text-align: center;
    }

    .action-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
    }

    .action-card mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #006633;
      margin-bottom: 12px;
    }

    .action-card h3 {
      margin: 0 0 8px;
      color: #2c3e50;
    }

    .action-card p {
      margin: 0;
      color: #7f8c8d;
      font-size: 14px;
    }

    .sessions-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .session-card {
      display: flex;
      align-items: center;
      padding: 16px 24px;
      gap: 24px;
    }

    .session-info {
      min-width: 200px;
    }

    .session-date, .session-time {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #7f8c8d;
      font-size: 14px;
    }

    .session-date mat-icon, .session-time mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .session-details {
      flex: 1;
    }

    .session-details h4 {
      margin: 0 0 4px;
      color: #006633;
    }

    .session-details p {
      margin: 0 0 8px;
      color: #2c3e50;
    }

    .docente {
      display: flex;
      align-items: center;
      gap: 4px;
      color: #7f8c8d;
      font-size: 13px;
    }

    .docente mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }

    .session-badges {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .badge-presencial {
      background-color: #3498db;
      color: white;
    }

    .badge-virtual {
      background-color: #9b59b6;
      color: white;
    }

    @media (max-width: 768px) {
      .session-card {
        flex-direction: column;
        align-items: flex-start;
      }

      .session-info {
        min-width: auto;
      }

      .session-badges {
        flex-direction: row;
      }
    }
  `]
})
export class EstudianteDashboardComponent implements OnInit {
  menuItems: MenuItem[] = [
    { icon: 'dashboard', label: 'Dashboard', route: '/estudiante' },
    { icon: 'add_circle', label: 'Nueva Solicitud', route: '/estudiante/nueva-solicitud' },
    { icon: 'list_alt', label: 'Mis Solicitudes', route: '/estudiante/mis-solicitudes' },
    { icon: 'history', label: 'Historial', route: '/estudiante/historial' },
    { icon: 'settings', label: 'Preferencias', route: '/estudiante/preferencias' }
  ];

  estadisticas: EstadisticasRapidas = {
    totalSolicitudes: 0,
    solicitudesPendientes: 0,
    solicitudesAceptadas: 0,
    solicitudesRealizadas: 0,
    solicitudesRechazadas: 0,
    sesionesEsteMes: 0,
    proximasSesiones: 0
  };

  proximasSesiones: SolicitudRefuerzo[] = [];

  get userName(): string {
    return this.authService.userName();
  }

  constructor(
    private authService: AuthService,
    private solicitudService: SolicitudService
  ) {}

  ngOnInit(): void {
    this.cargarDatos();
  }

  private cargarDatos(): void {
    const user = this.authService.getUser();
    if (user) {
      this.estadisticas = this.solicitudService.getEstadisticas(user.id, 'estudiante');
      
      const todasSolicitudes = this.solicitudService.getSolicitudesPorEstudiante(user.id);
      this.proximasSesiones = todasSolicitudes
        .filter(s => (s.estado === 'aceptada' || s.estado === 'espera_espacio') && 
                     new Date(s.fechaSolicitada) >= new Date())
        .sort((a, b) => new Date(a.fechaSolicitada).getTime() - new Date(b.fechaSolicitada).getTime())
        .slice(0, 5);
    }
  }
}
