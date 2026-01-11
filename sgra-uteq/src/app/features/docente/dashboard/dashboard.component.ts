import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatListModule } from '@angular/material/list';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatBadgeModule } from '@angular/material/badge';
import { MatTooltipModule } from '@angular/material/tooltip';

import { AuthService } from '../../../core/services/auth.service';
import { SolicitudService } from '../../../core/services/solicitud.service';
import { SesionService } from '../../../core/services/sesion.service';
import { DataService } from '../../../core/services/data.service';
import { SolicitudRefuerzo } from '../../../core/models/solicitud.model';

@Component({
  selector: 'app-docente-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatListModule,
    MatDividerModule,
    MatProgressBarModule,
    MatBadgeModule,
    MatTooltipModule
  ],
  template: `
    <div class="dashboard-container">
      <!-- Header de bienvenida -->
      <div class="welcome-header">
        <div class="welcome-content">
          <h1>Bienvenido, {{ usuario()?.nombres }}</h1>
          <p>Panel de gestión de refuerzos académicos</p>
        </div>
        <div class="header-actions">
          <button mat-raised-button color="primary" routerLink="/docente/disponibilidad">
            <mat-icon>schedule</mat-icon>
            Gestionar Disponibilidad
          </button>
        </div>
      </div>

      <!-- Estadísticas principales -->
      <div class="stats-grid">
        <mat-card class="stat-card pendientes">
          <mat-card-content>
            <div class="stat-icon">
              <mat-icon>pending_actions</mat-icon>
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ estadisticas().pendientes }}</span>
              <span class="stat-label">Solicitudes Pendientes</span>
            </div>
          </mat-card-content>
          <mat-card-actions>
            <button mat-button routerLink="/docente/solicitudes">
              Ver todas <mat-icon>arrow_forward</mat-icon>
            </button>
          </mat-card-actions>
        </mat-card>

        <mat-card class="stat-card programadas">
          <mat-card-content>
            <div class="stat-icon">
              <mat-icon>event</mat-icon>
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ estadisticas().programadas }}</span>
              <span class="stat-label">Sesiones Programadas</span>
            </div>
          </mat-card-content>
          <mat-card-actions>
            <button mat-button routerLink="/docente/sesiones">
              Ver calendario <mat-icon>arrow_forward</mat-icon>
            </button>
          </mat-card-actions>
        </mat-card>

        <mat-card class="stat-card completadas">
          <mat-card-content>
            <div class="stat-icon">
              <mat-icon>check_circle</mat-icon>
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ estadisticas().completadas }}</span>
              <span class="stat-label">Sesiones Completadas</span>
            </div>
          </mat-card-content>
          <mat-card-actions>
            <button mat-button routerLink="/docente/historial">
              Ver historial <mat-icon>arrow_forward</mat-icon>
            </button>
          </mat-card-actions>
        </mat-card>

        <mat-card class="stat-card estudiantes">
          <mat-card-content>
            <div class="stat-icon">
              <mat-icon>groups</mat-icon>
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ estadisticas().estudiantesAtendidos }}</span>
              <span class="stat-label">Estudiantes Atendidos</span>
            </div>
          </mat-card-content>
          <mat-card-actions>
            <button mat-button routerLink="/docente/reportes">
              Ver reportes <mat-icon>arrow_forward</mat-icon>
            </button>
          </mat-card-actions>
        </mat-card>
      </div>

      <!-- Contenido principal -->
      <div class="main-content">
        <!-- Solicitudes pendientes -->
        <mat-card class="solicitudes-card">
          <mat-card-header>
            <mat-card-title>
              <mat-icon>notifications_active</mat-icon>
              Solicitudes Pendientes de Revisión
            </mat-card-title>
            <span class="badge badge-warning" *ngIf="solicitudesPendientes().length > 0">
              {{ solicitudesPendientes().length }} nuevas
            </span>
          </mat-card-header>
          <mat-card-content>
            @if (solicitudesPendientes().length === 0) {
              <div class="empty-state">
                <mat-icon>inbox</mat-icon>
                <p>No tienes solicitudes pendientes</p>
              </div>
            } @else {
              <mat-list>
                @for (solicitud of solicitudesPendientes().slice(0, 5); track solicitud.id) {
                  <mat-list-item class="solicitud-item">
                    <mat-icon matListItemIcon>person</mat-icon>
                    <div matListItemTitle>
                      {{ solicitud.estudiante?.nombres || solicitud.estudianteNombre }} {{ solicitud.estudiante?.apellidos || '' }}
                    </div>
                    <div matListItemLine>
                      <span class="asignatura">{{ solicitud.asignatura?.nombre || solicitud.asignaturaNombre }}</span> • 
                      <span class="tema">{{ solicitud.tema }}</span>
                    </div>
                    <div matListItemMeta>
                      <span class="fecha">{{ solicitud.fechaCreacion | date:'dd/MM' }}</span>
                      <mat-chip [class]="'tipo-' + solicitud.tipo">
                        {{ solicitud.tipo | titlecase }}
                      </mat-chip>
                    </div>
                  </mat-list-item>
                  <mat-divider></mat-divider>
                }
              </mat-list>
            }
          </mat-card-content>
          <mat-card-actions align="end">
            <button mat-button color="primary" routerLink="/docente/solicitudes">
              Ver todas las solicitudes
              <mat-icon>arrow_forward</mat-icon>
            </button>
          </mat-card-actions>
        </mat-card>

        <!-- Próximas sesiones -->
        <mat-card class="sesiones-card">
          <mat-card-header>
            <mat-card-title>
              <mat-icon>today</mat-icon>
              Próximas Sesiones
            </mat-card-title>
          </mat-card-header>
          <mat-card-content>
            @if (proximasSesiones().length === 0) {
              <div class="empty-state">
                <mat-icon>event_busy</mat-icon>
                <p>No tienes sesiones programadas</p>
              </div>
            } @else {
              <div class="sesiones-list">
                @for (sesion of proximasSesiones().slice(0, 4); track sesion.id) {
                  <div class="sesion-item" [class.hoy]="esHoy(sesion.fechaProgramada)">
                    <div class="sesion-fecha">
                      <span class="dia">{{ sesion.fechaProgramada | date:'dd' }}</span>
                      <span class="mes">{{ sesion.fechaProgramada | date:'MMM' }}</span>
                    </div>
                    <div class="sesion-info">
                      <div class="sesion-hora">
                        <mat-icon>schedule</mat-icon>
                        {{ sesion.horaProgramada }}
                      </div>
                      <div class="sesion-estudiante">
                        {{ sesion.estudiante?.nombres || sesion.estudianteNombre }} {{ sesion.estudiante?.apellidos || '' }}
                      </div>
                      <div class="sesion-asignatura">
                        {{ sesion.asignatura?.nombre || sesion.asignaturaNombre }} - {{ sesion.tema }}
                      </div>
                      <div class="sesion-lugar">
                        <mat-icon>location_on</mat-icon>
                        {{ sesion.espacioAsignado?.nombre || sesion.modalidad | titlecase }}
                      </div>
                    </div>
                    <div class="sesion-actions">
                      <button mat-icon-button matTooltip="Registrar sesión" 
                              (click)="registrarSesion(sesion)">
                        <mat-icon>edit_note</mat-icon>
                      </button>
                    </div>
                  </div>
                }
              </div>
            }
          </mat-card-content>
          <mat-card-actions align="end">
            <button mat-button color="primary" routerLink="/docente/sesiones">
              Ver calendario completo
              <mat-icon>arrow_forward</mat-icon>
            </button>
          </mat-card-actions>
        </mat-card>
      </div>

      <!-- Acciones rápidas -->
      <div class="quick-actions">
        <h3>Acciones Rápidas</h3>
        <div class="actions-grid">
          <mat-card class="action-card" routerLink="/docente/solicitudes">
            <mat-icon color="primary">inbox</mat-icon>
            <span>Revisar Solicitudes</span>
          </mat-card>
          <mat-card class="action-card" routerLink="/docente/disponibilidad">
            <mat-icon color="accent">schedule</mat-icon>
            <span>Mi Disponibilidad</span>
          </mat-card>
          <mat-card class="action-card" routerLink="/docente/agrupar">
            <mat-icon color="primary">group_work</mat-icon>
            <span>Agrupar Sesiones</span>
          </mat-card>
          <mat-card class="action-card" routerLink="/docente/reportes">
            <mat-icon color="accent">assessment</mat-icon>
            <span>Mis Reportes</span>
          </mat-card>
        </div>
      </div>

      <!-- Indicadores de desempeño -->
      <mat-card class="desempeno-card">
        <mat-card-header>
          <mat-card-title>
            <mat-icon>trending_up</mat-icon>
            Indicadores del Período
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div class="indicadores-grid">
            <div class="indicador">
              <div class="indicador-header">
                <span>Tasa de Aceptación</span>
                <span class="valor">{{ tasaAceptacion() }}%</span>
              </div>
              <mat-progress-bar mode="determinate" [value]="tasaAceptacion()" 
                                color="primary"></mat-progress-bar>
            </div>
            <div class="indicador">
              <div class="indicador-header">
                <span>Asistencia Promedio</span>
                <span class="valor">{{ asistenciaPromedio() }}%</span>
              </div>
              <mat-progress-bar mode="determinate" [value]="asistenciaPromedio()" 
                                color="accent"></mat-progress-bar>
            </div>
            <div class="indicador">
              <div class="indicador-header">
                <span>Sesiones Completadas</span>
                <span class="valor">{{ porcentajeCompletadas() }}%</span>
              </div>
              <mat-progress-bar mode="determinate" [value]="porcentajeCompletadas()" 
                                color="primary"></mat-progress-bar>
            </div>
            <div class="indicador">
              <div class="indicador-header">
                <span>Horas de Refuerzo</span>
                <span class="valor">{{ horasRefuerzo() }} hrs</span>
              </div>
              <div class="horas-detail">
                <mat-icon>access_time</mat-icon>
                Este período académico
              </div>
            </div>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 24px;
      max-width: 1400px;
      margin: 0 auto;
    }

    .welcome-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 32px;
      padding: 24px;
      background: linear-gradient(135deg, #006633 0%, #004d26 100%);
      border-radius: 16px;
      color: white;

      h1 {
        margin: 0 0 8px 0;
        font-size: 28px;
        color: white;
      }

      p {
        margin: 0;
        opacity: 0.9;
        color: white;
      }

      .header-actions button {
        background: #C9A227;
        color: white;
      }
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 24px;
      margin-bottom: 32px;

      @media (max-width: 1200px) {
        grid-template-columns: repeat(2, 1fr);
      }

      @media (max-width: 600px) {
        grid-template-columns: 1fr;
      }
    }

    .stat-card {
      border-radius: 16px;
      overflow: hidden;

      mat-card-content {
        display: flex;
        align-items: center;
        gap: 20px;
        padding: 24px;
      }

      .stat-icon {
        width: 64px;
        height: 64px;
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;

        mat-icon {
          font-size: 32px;
          width: 32px;
          height: 32px;
          color: white;
        }
      }

      .stat-info {
        display: flex;
        flex-direction: column;

        .stat-value {
          font-size: 36px;
          font-weight: 700;
          line-height: 1;
        }

        .stat-label {
          font-size: 14px;
          color: #666;
          margin-top: 4px;
        }
      }

      &.pendientes .stat-icon {
        background: linear-gradient(135deg, #ff9800, #f57c00);
      }

      &.programadas .stat-icon {
        background: linear-gradient(135deg, #9c27b0, #7b1fa2);
      }

      &.completadas .stat-icon {
        background: linear-gradient(135deg, #4caf50, #388e3c);
      }

      &.estudiantes .stat-icon {
        background: linear-gradient(135deg, #2196f3, #1976d2);
      }

      mat-card-actions {
        padding: 0 16px 16px;
        
        button {
          mat-icon {
            font-size: 18px;
            width: 18px;
            height: 18px;
          }
        }
      }
    }

    .main-content {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      margin-bottom: 32px;

      @media (max-width: 900px) {
        grid-template-columns: 1fr;
      }
    }

    .solicitudes-card, .sesiones-card {
      border-radius: 16px;

      mat-card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;

        mat-card-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 18px;
        }
      }

      .empty-state {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 32px;
        color: #999;

        mat-icon {
          font-size: 48px;
          width: 48px;
          height: 48px;
          margin-bottom: 8px;
        }
      }

      .solicitud-item {
        .asignatura {
          color: #006633;
          font-weight: 500;
        }

        .tema {
          color: #666;
        }

        .fecha {
          font-size: 12px;
          color: #999;
          margin-right: 8px;
        }

        .tipo-individual {
          background-color: #e3f2fd;
          color: #1976d2;
        }

        .tipo-grupal {
          background-color: #f3e5f5;
          color: #7b1fa2;
        }
      }
    }

    .sesiones-list {
      .sesion-item {
        display: flex;
        gap: 16px;
        padding: 16px;
        border-radius: 12px;
        background: #f5f5f5;
        margin-bottom: 12px;
        transition: all 0.2s;

        &:hover {
          background: #eeeeee;
        }

        &.hoy {
          background: linear-gradient(135deg, #e8eaf6, #c5cae9);
          border-left: 4px solid #3f51b5;
        }

        .sesion-fecha {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-width: 50px;
          padding: 8px;
          background: white;
          border-radius: 8px;

          .dia {
            font-size: 24px;
            font-weight: 700;
            color: #006633;
          }

          .mes {
            font-size: 12px;
            color: #666;
            text-transform: uppercase;
          }
        }

        .sesion-info {
          flex: 1;

          .sesion-hora {
            display: flex;
            align-items: center;
            gap: 4px;
            font-weight: 500;
            color: #006633;

            mat-icon {
              font-size: 16px;
              width: 16px;
              height: 16px;
            }
          }

          .sesion-estudiante {
            font-weight: 500;
            margin: 4px 0;
          }

          .sesion-asignatura {
            font-size: 13px;
            color: #666;
          }

          .sesion-lugar {
            display: flex;
            align-items: center;
            gap: 4px;
            font-size: 12px;
            color: #999;
            margin-top: 4px;

            mat-icon {
              font-size: 14px;
              width: 14px;
              height: 14px;
            }
          }
        }

        .sesion-actions {
          display: flex;
          align-items: center;
        }
      }
    }

    .quick-actions {
      margin-bottom: 32px;

      h3 {
        margin: 0 0 16px 0;
        color: #333;
      }

      .actions-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 16px;

        @media (max-width: 900px) {
          grid-template-columns: repeat(2, 1fr);
        }
      }

      .action-card {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 24px;
        text-align: center;
        cursor: pointer;
        transition: all 0.2s;
        border-radius: 12px;

        &:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 24px rgba(0,0,0,0.12);
        }

        mat-icon {
          font-size: 36px;
          width: 36px;
          height: 36px;
          margin-bottom: 12px;
        }

        span {
          font-weight: 500;
          color: #333;
        }
      }
    }

    .desempeno-card {
      border-radius: 16px;

      mat-card-title {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .indicadores-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 24px;
        padding: 16px 0;

        @media (max-width: 900px) {
          grid-template-columns: repeat(2, 1fr);
        }

        @media (max-width: 500px) {
          grid-template-columns: 1fr;
        }
      }

      .indicador {
        .indicador-header {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;

          span {
            font-size: 14px;
            color: #666;
          }

          .valor {
            font-weight: 700;
            color: #006633;
          }
        }

        .horas-detail {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 8px;
          font-size: 12px;
          color: #999;

          mat-icon {
            font-size: 16px;
            width: 16px;
            height: 16px;
          }
        }
      }
    }
  `]
})
export class DocenteDashboardComponent implements OnInit {
  private authService = inject(AuthService);
  private solicitudService = inject(SolicitudService);
  private sesionService = inject(SesionService);

  usuario = this.authService.usuario;
  
  estadisticas = signal({
    pendientes: 0,
    programadas: 0,
    completadas: 0,
    estudiantesAtendidos: 0
  });

  solicitudesPendientes = signal<SolicitudRefuerzo[]>([]);
  proximasSesiones = signal<SolicitudRefuerzo[]>([]);

  // Indicadores calculados
  tasaAceptacion = signal(85);
  asistenciaPromedio = signal(92);
  porcentajeCompletadas = signal(78);
  horasRefuerzo = signal(24);

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    const todasSolicitudes = this.solicitudService.solicitudes();
    
    // Filtrar solicitudes pendientes
    this.solicitudesPendientes.set(
      todasSolicitudes.filter(s => s.estado === 'pendiente')
    );

    // Filtrar sesiones programadas
    this.proximasSesiones.set(
      todasSolicitudes.filter(s => s.estado === 'programada')
    );

    // Calcular estadísticas
    this.estadisticas.set({
      pendientes: todasSolicitudes.filter(s => s.estado === 'pendiente').length,
      programadas: todasSolicitudes.filter(s => s.estado === 'programada').length,
      completadas: todasSolicitudes.filter(s => s.estado === 'completada').length,
      estudiantesAtendidos: new Set(
        todasSolicitudes
          .filter(s => s.estado === 'completada')
          .map(s => s.estudiante?.id || s.estudianteId)
      ).size
    });
  }

  esHoy(fecha: Date | undefined): boolean {
    if (!fecha) return false;
    const hoy = new Date();
    const fechaSesion = new Date(fecha);
    return fechaSesion.toDateString() === hoy.toDateString();
  }

  registrarSesion(sesion: SolicitudRefuerzo): void {
    // Navegar a registro de sesión
    console.log('Registrar sesión:', sesion);
  }
}
