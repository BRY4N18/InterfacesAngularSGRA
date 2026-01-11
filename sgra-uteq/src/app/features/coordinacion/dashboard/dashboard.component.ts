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
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTabsModule } from '@angular/material/tabs';

import { SolicitudService } from '../../../core/services/solicitud.service';
import { EspacioService } from '../../../core/services/espacio.service';
import { DataService } from '../../../core/services/data.service';
import { ReporteService } from '../../../core/services/reporte.service';

@Component({
  selector: 'app-coordinacion-dashboard',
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
    MatTooltipModule,
    MatTabsModule
  ],
  template: `
    <div class="dashboard-container">
      <!-- Header -->
      <div class="welcome-header">
        <div class="welcome-content">
          <h1>Panel de Coordinación</h1>
          <p>Sistema de Gestión de Refuerzo Académico - UTEQ</p>
        </div>
        <div class="header-actions">
          <button mat-raised-button (click)="generarReporteGeneral()">
            <mat-icon>download</mat-icon>
            Exportar Reporte
          </button>
        </div>
      </div>

      <!-- Estadísticas generales -->
      <div class="stats-grid">
        <mat-card class="stat-card total-solicitudes">
          <mat-card-content>
            <div class="stat-icon">
              <mat-icon>description</mat-icon>
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ estadisticasGenerales().totalSolicitudes }}</span>
              <span class="stat-label">Total Solicitudes</span>
              <span class="stat-trend positive">
                <mat-icon>trending_up</mat-icon>
                +15% este mes
              </span>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card sesiones-activas">
          <mat-card-content>
            <div class="stat-icon">
              <mat-icon>event</mat-icon>
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ estadisticasGenerales().sesionesActivas }}</span>
              <span class="stat-label">Sesiones Activas</span>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card docentes-activos">
          <mat-card-content>
            <div class="stat-icon">
              <mat-icon>school</mat-icon>
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ estadisticasGenerales().docentesActivos }}</span>
              <span class="stat-label">Docentes Activos</span>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card estudiantes-atendidos">
          <mat-card-content>
            <div class="stat-icon">
              <mat-icon>groups</mat-icon>
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ estadisticasGenerales().estudiantesAtendidos }}</span>
              <span class="stat-label">Estudiantes Atendidos</span>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card espacios">
          <mat-card-content>
            <div class="stat-icon">
              <mat-icon>meeting_room</mat-icon>
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ estadisticasGenerales().espaciosDisponibles }}</span>
              <span class="stat-label">Espacios Disponibles</span>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card tasa-cumplimiento">
          <mat-card-content>
            <div class="stat-icon">
              <mat-icon>check_circle</mat-icon>
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ estadisticasGenerales().tasaCumplimiento }}%</span>
              <span class="stat-label">Tasa de Cumplimiento</span>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Contenido principal -->
      <div class="main-content">
        <!-- Panel izquierdo -->
        <div class="left-panel">
          <!-- Resumen por estado -->
          <mat-card class="estados-card">
            <mat-card-header>
              <mat-card-title>
                <mat-icon>pie_chart</mat-icon>
                Estado de Solicitudes
              </mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="estados-lista">
                <div class="estado-item">
                  <div class="estado-info">
                    <span class="estado-color pendiente"></span>
                    <span class="estado-nombre">Pendientes</span>
                  </div>
                  <div class="estado-barra">
                    <div class="barra-track">
                      <div class="barra-fill pendiente" 
                           [style.width.%]="getPorcentajeEstado('pendiente')"></div>
                    </div>
                  </div>
                  <span class="estado-count">{{ contadorEstados().pendiente }}</span>
                </div>

                <div class="estado-item">
                  <div class="estado-info">
                    <span class="estado-color aceptada"></span>
                    <span class="estado-nombre">Aceptadas</span>
                  </div>
                  <div class="estado-barra">
                    <div class="barra-track">
                      <div class="barra-fill aceptada" 
                           [style.width.%]="getPorcentajeEstado('aceptada')"></div>
                    </div>
                  </div>
                  <span class="estado-count">{{ contadorEstados().aceptada }}</span>
                </div>

                <div class="estado-item">
                  <div class="estado-info">
                    <span class="estado-color programada"></span>
                    <span class="estado-nombre">Programadas</span>
                  </div>
                  <div class="estado-barra">
                    <div class="barra-track">
                      <div class="barra-fill programada" 
                           [style.width.%]="getPorcentajeEstado('programada')"></div>
                    </div>
                  </div>
                  <span class="estado-count">{{ contadorEstados().programada }}</span>
                </div>

                <div class="estado-item">
                  <div class="estado-info">
                    <span class="estado-color completada"></span>
                    <span class="estado-nombre">Completadas</span>
                  </div>
                  <div class="estado-barra">
                    <div class="barra-track">
                      <div class="barra-fill completada" 
                           [style.width.%]="getPorcentajeEstado('completada')"></div>
                    </div>
                  </div>
                  <span class="estado-count">{{ contadorEstados().completada }}</span>
                </div>

                <div class="estado-item">
                  <div class="estado-info">
                    <span class="estado-color rechazada"></span>
                    <span class="estado-nombre">Rechazadas</span>
                  </div>
                  <div class="estado-barra">
                    <div class="barra-track">
                      <div class="barra-fill rechazada" 
                           [style.width.%]="getPorcentajeEstado('rechazada')"></div>
                    </div>
                  </div>
                  <span class="estado-count">{{ contadorEstados().rechazada }}</span>
                </div>
              </div>
            </mat-card-content>
          </mat-card>

          <!-- Ocupación de espacios -->
          <mat-card class="espacios-card">
            <mat-card-header>
              <mat-card-title>
                <mat-icon>meeting_room</mat-icon>
                Ocupación de Espacios
              </mat-card-title>
              <button mat-button color="primary" routerLink="/coordinacion/espacios">
                Ver todos
              </button>
            </mat-card-header>
            <mat-card-content>
              <div class="espacios-lista">
                @for (espacio of espaciosResumen(); track espacio.id) {
                  <div class="espacio-item">
                    <div class="espacio-info">
                      <span class="espacio-nombre">{{ espacio.nombre }}</span>
                      <span class="espacio-edificio">{{ espacio.edificio }}</span>
                    </div>
                    <div class="espacio-ocupacion">
                      <mat-progress-bar mode="determinate" 
                                        [value]="espacio.porcentajeOcupacion"
                                        [color]="espacio.porcentajeOcupacion > 80 ? 'warn' : 'primary'">
                      </mat-progress-bar>
                      <span>{{ espacio.porcentajeOcupacion }}%</span>
                    </div>
                  </div>
                }
              </div>
            </mat-card-content>
          </mat-card>
        </div>

        <!-- Panel derecho -->
        <div class="right-panel">
          <!-- Top docentes -->
          <mat-card class="docentes-card">
            <mat-card-header>
              <mat-card-title>
                <mat-icon>emoji_events</mat-icon>
                Docentes más Activos
              </mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="docentes-ranking">
                @for (docente of topDocentes(); track docente.id; let i = $index) {
                  <div class="docente-item" [class.top]="i < 3">
                    <span class="posicion">{{ i + 1 }}</span>
                    <div class="docente-info">
                      <span class="docente-nombre">{{ docente.nombre }}</span>
                      <span class="docente-asignatura">{{ docente.asignatura }}</span>
                    </div>
                    <div class="docente-stats">
                      <span class="sesiones">{{ docente.sesiones }} sesiones</span>
                      <span class="horas">{{ docente.horas }} hrs</span>
                    </div>
                  </div>
                }
              </div>
            </mat-card-content>
          </mat-card>

          <!-- Asignaturas más solicitadas -->
          <mat-card class="asignaturas-card">
            <mat-card-header>
              <mat-card-title>
                <mat-icon>auto_stories</mat-icon>
                Asignaturas más Solicitadas
              </mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="asignaturas-lista">
                @for (asignatura of topAsignaturas(); track asignatura.id) {
                  <div class="asignatura-item">
                    <div class="asignatura-info">
                      <span class="asignatura-nombre">{{ asignatura.nombre }}</span>
                      <span class="asignatura-codigo">{{ asignatura.codigo }}</span>
                    </div>
                    <div class="asignatura-barra">
                      <div class="barra-track">
                        <div class="barra-fill" 
                             [style.width.%]="asignatura.porcentaje"></div>
                      </div>
                    </div>
                    <span class="asignatura-count">{{ asignatura.solicitudes }}</span>
                  </div>
                }
              </div>
            </mat-card-content>
          </mat-card>
        </div>
      </div>

      <!-- Acciones rápidas -->
      <div class="quick-actions">
        <h3>Acciones de Coordinación</h3>
        <div class="actions-grid">
          <mat-card class="action-card" routerLink="/coordinacion/espacios">
            <mat-icon>meeting_room</mat-icon>
            <span>Gestionar Espacios</span>
            <p>Administra aulas y laboratorios</p>
          </mat-card>
          <mat-card class="action-card" routerLink="/coordinacion/reservas">
            <mat-icon>event_note</mat-icon>
            <span>Ver Reservas</span>
            <p>Consulta reservas de espacios</p>
          </mat-card>
          <mat-card class="action-card" routerLink="/coordinacion/carga-datos">
            <mat-icon>upload_file</mat-icon>
            <span>Cargar Datos</span>
            <p>Importar estudiantes y docentes</p>
          </mat-card>
          <mat-card class="action-card" routerLink="/coordinacion/reportes">
            <mat-icon>assessment</mat-icon>
            <span>Reportes</span>
            <p>Genera informes detallados</p>
          </mat-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 24px;
      max-width: 1600px;
      margin: 0 auto;
    }

    .welcome-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 32px;
      padding: 24px 32px;
      background: linear-gradient(135deg, #006633 0%, #004d26 50%, #003319 100%);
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
      grid-template-columns: repeat(6, 1fr);
      gap: 20px;
      margin-bottom: 32px;

      @media (max-width: 1400px) {
        grid-template-columns: repeat(3, 1fr);
      }

      @media (max-width: 900px) {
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
        gap: 16px;
        padding: 20px;
      }

      .stat-icon {
        width: 56px;
        height: 56px;
        border-radius: 14px;
        display: flex;
        align-items: center;
        justify-content: center;

        mat-icon {
          font-size: 28px;
          width: 28px;
          height: 28px;
          color: white;
        }
      }

      .stat-info {
        display: flex;
        flex-direction: column;

        .stat-value {
          font-size: 28px;
          font-weight: 700;
          color: #006633;
          line-height: 1;
        }

        .stat-label {
          font-size: 12px;
          color: #666;
          margin-top: 4px;
        }

        .stat-trend {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 11px;
          margin-top: 4px;

          mat-icon {
            font-size: 14px;
            width: 14px;
            height: 14px;
          }

          &.positive {
            color: #4caf50;
          }

          &.negative {
            color: #f44336;
          }
        }
      }

      &.total-solicitudes .stat-icon {
        background: linear-gradient(135deg, #3f51b5, #5c6bc0);
      }

      &.sesiones-activas .stat-icon {
        background: linear-gradient(135deg, #9c27b0, #ab47bc);
      }

      &.docentes-activos .stat-icon {
        background: linear-gradient(135deg, #00bcd4, #26c6da);
      }

      &.estudiantes-atendidos .stat-icon {
        background: linear-gradient(135deg, #ff9800, #ffa726);
      }

      &.espacios .stat-icon {
        background: linear-gradient(135deg, #4caf50, #66bb6a);
      }

      &.tasa-cumplimiento .stat-icon {
        background: linear-gradient(135deg, #e91e63, #ec407a);
      }
    }

    .main-content {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      margin-bottom: 32px;

      @media (max-width: 1100px) {
        grid-template-columns: 1fr;
      }
    }

    .left-panel, .right-panel {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .estados-card, .espacios-card, .docentes-card, .asignaturas-card {
      border-radius: 16px;
      flex: 1;

      mat-card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;

        mat-card-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 16px;
        }
      }
    }

    .estados-lista {
      .estado-item {
        display: grid;
        grid-template-columns: 120px 1fr 50px;
        align-items: center;
        gap: 12px;
        padding: 12px 0;
        border-bottom: 1px solid #f0f0f0;

        &:last-child {
          border-bottom: none;
        }

        .estado-info {
          display: flex;
          align-items: center;
          gap: 8px;

          .estado-color {
            width: 12px;
            height: 12px;
            border-radius: 50%;

            &.pendiente { background: #ff9800; }
            &.aceptada { background: #2196f3; }
            &.programada { background: #9c27b0; }
            &.completada { background: #4caf50; }
            &.rechazada { background: #f44336; }
          }

          .estado-nombre {
            font-size: 14px;
          }
        }

        .estado-barra {
          .barra-track {
            height: 8px;
            background: #f0f0f0;
            border-radius: 4px;
            overflow: hidden;

            .barra-fill {
              height: 100%;
              border-radius: 4px;
              transition: width 0.3s;

              &.pendiente { background: #ff9800; }
              &.aceptada { background: #2196f3; }
              &.programada { background: #9c27b0; }
              &.completada { background: #4caf50; }
              &.rechazada { background: #f44336; }
            }
          }
        }

        .estado-count {
          font-weight: 600;
          text-align: right;
          color: #006633;
        }
      }
    }

    .espacios-lista {
      .espacio-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 0;
        border-bottom: 1px solid #f0f0f0;

        &:last-child {
          border-bottom: none;
        }

        .espacio-info {
          display: flex;
          flex-direction: column;

          .espacio-nombre {
            font-weight: 500;
          }

          .espacio-edificio {
            font-size: 12px;
            color: #666;
          }
        }

        .espacio-ocupacion {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 150px;

          mat-progress-bar {
            flex: 1;
          }

          span {
            font-weight: 600;
            font-size: 13px;
            min-width: 40px;
            text-align: right;
          }
        }
      }
    }

    .docentes-ranking {
      .docente-item {
        display: grid;
        grid-template-columns: 32px 1fr auto;
        align-items: center;
        gap: 12px;
        padding: 12px 0;
        border-bottom: 1px solid #f0f0f0;

        &:last-child {
          border-bottom: none;
        }

        &.top .posicion {
          background: linear-gradient(135deg, #ffd700, #ffb300);
          color: #333;
        }

        .posicion {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: #e0e0e0;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          font-size: 13px;
        }

        .docente-info {
          display: flex;
          flex-direction: column;

          .docente-nombre {
            font-weight: 500;
          }

          .docente-asignatura {
            font-size: 12px;
            color: #666;
          }
        }

        .docente-stats {
          display: flex;
          flex-direction: column;
          align-items: flex-end;

          .sesiones {
            font-weight: 600;
            color: #006633;
          }

          .horas {
            font-size: 12px;
            color: #666;
          }
        }
      }
    }

    .asignaturas-lista {
      .asignatura-item {
        display: grid;
        grid-template-columns: 1fr 100px 40px;
        align-items: center;
        gap: 12px;
        padding: 12px 0;
        border-bottom: 1px solid #f0f0f0;

        &:last-child {
          border-bottom: none;
        }

        .asignatura-info {
          display: flex;
          flex-direction: column;

          .asignatura-nombre {
            font-weight: 500;
            font-size: 14px;
          }

          .asignatura-codigo {
            font-size: 11px;
            color: #666;
          }
        }

        .asignatura-barra {
          .barra-track {
            height: 6px;
            background: #f0f0f0;
            border-radius: 3px;
            overflow: hidden;

            .barra-fill {
              height: 100%;
              background: linear-gradient(90deg, #006633, #008040);
              border-radius: 3px;
            }
          }
        }

        .asignatura-count {
          font-weight: 600;
          text-align: right;
          color: #006633;
        }
      }
    }

    .quick-actions {
      h3 {
        margin: 0 0 16px 0;
        color: #333;
      }

      .actions-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 20px;

        @media (max-width: 1000px) {
          grid-template-columns: repeat(2, 1fr);
        }

        @media (max-width: 600px) {
          grid-template-columns: 1fr;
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
        border-radius: 16px;

        &:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 24px rgba(0,0,0,0.12);
        }

        mat-icon {
          font-size: 40px;
          width: 40px;
          height: 40px;
          color: #006633;
          margin-bottom: 12px;
        }

        span {
          font-weight: 600;
          font-size: 16px;
          color: #333;
          margin-bottom: 8px;
        }

        p {
          margin: 0;
          font-size: 13px;
          color: #666;
        }
      }
    }
  `]
})
export class CoordinacionDashboardComponent implements OnInit {
  private solicitudService = inject(SolicitudService);
  private espacioService = inject(EspacioService);
  private dataService = inject(DataService);
  private reporteService = inject(ReporteService);

  estadisticasGenerales = signal({
    totalSolicitudes: 0,
    sesionesActivas: 0,
    docentesActivos: 0,
    estudiantesAtendidos: 0,
    espaciosDisponibles: 0,
    tasaCumplimiento: 0
  });

  contadorEstados = signal({
    pendiente: 0,
    aceptada: 0,
    programada: 0,
    completada: 0,
    rechazada: 0,
    cancelada: 0
  });

  espaciosResumen = signal<any[]>([]);
  topDocentes = signal<any[]>([]);
  topAsignaturas = signal<any[]>([]);

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    const solicitudes = this.solicitudService.solicitudes();
    const espacios = this.espacioService.espacios();
    const docentes = this.dataService.docentes();

    // Calcular estadísticas
    this.estadisticasGenerales.set({
      totalSolicitudes: solicitudes.length,
      sesionesActivas: solicitudes.filter(s => s.estado === 'programada').length,
      docentesActivos: docentes.length,
      estudiantesAtendidos: new Set(solicitudes.map(s => s.estudiante?.id || s.estudianteId)).size,
      espaciosDisponibles: espacios.filter(e => e.disponible).length,
      tasaCumplimiento: this.calcularTasaCumplimiento(solicitudes)
    });

    // Contador por estados
    this.contadorEstados.set({
      pendiente: solicitudes.filter(s => s.estado === 'pendiente').length,
      aceptada: solicitudes.filter(s => s.estado === 'aceptada').length,
      programada: solicitudes.filter(s => s.estado === 'programada').length,
      completada: solicitudes.filter(s => s.estado === 'completada').length,
      rechazada: solicitudes.filter(s => s.estado === 'rechazada').length,
      cancelada: solicitudes.filter(s => s.estado === 'cancelada').length
    });

    // Resumen de espacios
    this.espaciosResumen.set(espacios.slice(0, 5).map(e => ({
      ...e,
      porcentajeOcupacion: Math.floor(Math.random() * 80) + 10
    })));

    // Top docentes
    this.topDocentes.set([
      { id: '1', nombre: 'Dr. Juan Pérez', asignatura: 'Cálculo', sesiones: 15, horas: 22 },
      { id: '2', nombre: 'Ing. María García', asignatura: 'Programación', sesiones: 12, horas: 18 },
      { id: '3', nombre: 'Msc. Carlos López', asignatura: 'Física', sesiones: 10, horas: 15 },
      { id: '4', nombre: 'Dra. Ana Martínez', asignatura: 'Química', sesiones: 8, horas: 12 },
      { id: '5', nombre: 'Ing. Pedro Sánchez', asignatura: 'Redes', sesiones: 7, horas: 10 }
    ]);

    // Top asignaturas
    this.topAsignaturas.set([
      { id: '1', nombre: 'Cálculo Diferencial', codigo: 'MAT101', solicitudes: 25, porcentaje: 100 },
      { id: '2', nombre: 'Programación I', codigo: 'INF101', solicitudes: 20, porcentaje: 80 },
      { id: '3', nombre: 'Física I', codigo: 'FIS101', solicitudes: 18, porcentaje: 72 },
      { id: '4', nombre: 'Química General', codigo: 'QUI101', solicitudes: 15, porcentaje: 60 },
      { id: '5', nombre: 'Inglés Técnico', codigo: 'ING201', solicitudes: 12, porcentaje: 48 }
    ]);
  }

  calcularTasaCumplimiento(solicitudes: any[]): number {
    const completadas = solicitudes.filter(s => s.estado === 'completada').length;
    const programadas = solicitudes.filter(s => 
      s.estado === 'completada' || s.estado === 'programada'
    ).length;
    return programadas > 0 ? Math.round((completadas / programadas) * 100) : 0;
  }

  getPorcentajeEstado(estado: string): number {
    const total = this.estadisticasGenerales().totalSolicitudes;
    if (total === 0) return 0;
    const count = (this.contadorEstados() as any)[estado] || 0;
    return (count / total) * 100;
  }

  generarReporteGeneral(): void {
    this.reporteService.generarReporteGeneral();
  }
}
