import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';

import { SolicitudService } from '../../../core/services/solicitud.service';
import { DataService } from '../../../core/services/data.service';
import { NotificacionService } from '../../../core/services/notificacion.service';
import { SolicitudRefuerzo, EstadoSolicitud } from '../../../core/models/solicitud.model';

@Component({
  selector: 'app-mis-solicitudes',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatTooltipModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    MatPaginatorModule,
    MatSortModule,
    MatMenuModule,
    MatDividerModule
  ],
  template: `
    <div class="mis-solicitudes-container">
      <!-- Header -->
      <div class="page-header">
        <div class="header-content">
          <h1>
            <mat-icon>list_alt</mat-icon>
            Mis Solicitudes
          </h1>
          <p class="subtitle">Consulta el estado de tus solicitudes de refuerzo académico</p>
        </div>
        <button mat-raised-button color="primary" routerLink="/estudiante/nueva-solicitud">
          <mat-icon>add</mat-icon>
          Nueva Solicitud
        </button>
      </div>

      <!-- Filtros -->
      <mat-card class="filtros-card">
        <mat-card-content>
          <div class="filtros-grid">
            <mat-form-field appearance="outline">
              <mat-label>Buscar</mat-label>
              <input matInput [(ngModel)]="filtros.busqueda" 
                     placeholder="Tema, asignatura, docente..."
                     (ngModelChange)="aplicarFiltros()">
              <mat-icon matSuffix>search</mat-icon>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Estado</mat-label>
              <mat-select [(ngModel)]="filtros.estado" (ngModelChange)="aplicarFiltros()">
                <mat-option value="">Todos</mat-option>
                <mat-option value="pendiente">Pendiente</mat-option>
                <mat-option value="aceptada">Aceptada</mat-option>
                <mat-option value="rechazada">Rechazada</mat-option>
                <mat-option value="programada">Programada</mat-option>
                <mat-option value="completada">Completada</mat-option>
                <mat-option value="cancelada">Cancelada</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Asignatura</mat-label>
              <mat-select [(ngModel)]="filtros.asignatura" (ngModelChange)="aplicarFiltros()">
                <mat-option value="">Todas</mat-option>
                @for (asignatura of asignaturas(); track asignatura.id) {
                  <mat-option [value]="asignatura.id">{{ asignatura.nombre }}</mat-option>
                }
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Tipo</mat-label>
              <mat-select [(ngModel)]="filtros.tipo" (ngModelChange)="aplicarFiltros()">
                <mat-option value="">Todos</mat-option>
                <mat-option value="individual">Individual</mat-option>
                <mat-option value="grupal">Grupal</mat-option>
              </mat-select>
            </mat-form-field>

            <button mat-stroked-button (click)="limpiarFiltros()" class="btn-limpiar">
              <mat-icon>clear_all</mat-icon>
              Limpiar
            </button>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Resumen de estados -->
      <div class="estados-resumen">
        <div class="estado-card pendiente" (click)="filtrarPorEstado('pendiente')">
          <mat-icon>hourglass_empty</mat-icon>
          <div class="estado-info">
            <span class="estado-count">{{ contadorPorEstado().pendiente }}</span>
            <span class="estado-label">Pendientes</span>
          </div>
        </div>
        <div class="estado-card aceptada" (click)="filtrarPorEstado('aceptada')">
          <mat-icon>thumb_up</mat-icon>
          <div class="estado-info">
            <span class="estado-count">{{ contadorPorEstado().aceptada }}</span>
            <span class="estado-label">Aceptadas</span>
          </div>
        </div>
        <div class="estado-card programada" (click)="filtrarPorEstado('programada')">
          <mat-icon>event</mat-icon>
          <div class="estado-info">
            <span class="estado-count">{{ contadorPorEstado().programada }}</span>
            <span class="estado-label">Programadas</span>
          </div>
        </div>
        <div class="estado-card completada" (click)="filtrarPorEstado('completada')">
          <mat-icon>check_circle</mat-icon>
          <div class="estado-info">
            <span class="estado-count">{{ contadorPorEstado().completada }}</span>
            <span class="estado-label">Completadas</span>
          </div>
        </div>
      </div>

      <!-- Tabla de solicitudes -->
      <mat-card class="tabla-card">
        @if (cargando()) {
          <div class="loading-container">
            <mat-spinner diameter="40"></mat-spinner>
            <p>Cargando solicitudes...</p>
          </div>
        } @else if (solicitudesFiltradas().length === 0) {
          <div class="empty-state">
            <mat-icon>inbox</mat-icon>
            <h3>No tienes solicitudes</h3>
            <p>Crea tu primera solicitud de refuerzo académico</p>
            <button mat-raised-button color="primary" routerLink="/estudiante/nueva-solicitud">
              <mat-icon>add</mat-icon>
              Nueva Solicitud
            </button>
          </div>
        } @else {
          <div class="table-container">
            <table mat-table [dataSource]="solicitudesPaginadas()" matSort (matSortChange)="ordenar($event)">
              
              <!-- Columna Fecha -->
              <ng-container matColumnDef="fecha">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Fecha</th>
                <td mat-cell *matCellDef="let solicitud">
                  <div class="fecha-cell">
                    <span class="fecha">{{ solicitud.fechaCreacion | date:'dd/MM/yyyy' }}</span>
                    <span class="hora">{{ solicitud.fechaCreacion | date:'HH:mm' }}</span>
                  </div>
                </td>
              </ng-container>

              <!-- Columna Asignatura -->
              <ng-container matColumnDef="asignatura">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Asignatura</th>
                <td mat-cell *matCellDef="let solicitud">
                  <div class="asignatura-cell">
                    <span class="nombre">{{ solicitud.asignatura.nombre }}</span>
                    <span class="codigo">{{ solicitud.asignatura.codigo }}</span>
                  </div>
                </td>
              </ng-container>

              <!-- Columna Tema -->
              <ng-container matColumnDef="tema">
                <th mat-header-cell *matHeaderCellDef>Tema</th>
                <td mat-cell *matCellDef="let solicitud">
                  <span class="tema-text" [matTooltip]="solicitud.tema">
                    {{ solicitud.tema | slice:0:40 }}{{ solicitud.tema.length > 40 ? '...' : '' }}
                  </span>
                </td>
              </ng-container>

              <!-- Columna Docente -->
              <ng-container matColumnDef="docente">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Docente</th>
                <td mat-cell *matCellDef="let solicitud">
                  <div class="docente-cell">
                    <mat-icon>person</mat-icon>
                    <span>{{ solicitud.docente.nombres }} {{ solicitud.docente.apellidos }}</span>
                  </div>
                </td>
              </ng-container>

              <!-- Columna Tipo -->
              <ng-container matColumnDef="tipo">
                <th mat-header-cell *matHeaderCellDef>Tipo</th>
                <td mat-cell *matCellDef="let solicitud">
                  <mat-chip [class]="'tipo-chip ' + solicitud.tipo">
                    <mat-icon>{{ solicitud.tipo === 'individual' ? 'person' : 'group' }}</mat-icon>
                    {{ solicitud.tipo | titlecase }}
                  </mat-chip>
                </td>
              </ng-container>

              <!-- Columna Estado -->
              <ng-container matColumnDef="estado">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Estado</th>
                <td mat-cell *matCellDef="let solicitud">
                  <span class="badge" [class]="'badge-' + solicitud.estado">
                    {{ getEstadoLabel(solicitud.estado) }}
                  </span>
                </td>
              </ng-container>

              <!-- Columna Acciones -->
              <ng-container matColumnDef="acciones">
                <th mat-header-cell *matHeaderCellDef>Acciones</th>
                <td mat-cell *matCellDef="let solicitud">
                  <button mat-icon-button [matMenuTriggerFor]="menu" 
                          matTooltip="Más opciones">
                    <mat-icon>more_vert</mat-icon>
                  </button>
                  <mat-menu #menu="matMenu">
                    <button mat-menu-item (click)="verDetalle(solicitud)">
                      <mat-icon>visibility</mat-icon>
                      <span>Ver detalle</span>
                    </button>
                    @if (solicitud.estado === 'pendiente') {
                      <button mat-menu-item (click)="editarSolicitud(solicitud)">
                        <mat-icon>edit</mat-icon>
                        <span>Editar</span>
                      </button>
                      <mat-divider></mat-divider>
                      <button mat-menu-item class="text-danger" (click)="cancelarSolicitud(solicitud)">
                        <mat-icon color="warn">cancel</mat-icon>
                        <span>Cancelar</span>
                      </button>
                    }
                    @if (solicitud.estado === 'programada') {
                      <button mat-menu-item (click)="verHorario(solicitud)">
                        <mat-icon>event</mat-icon>
                        <span>Ver horario</span>
                      </button>
                    }
                    @if (solicitud.estado === 'completada') {
                      <button mat-menu-item (click)="verHistorial(solicitud)">
                        <mat-icon>history</mat-icon>
                        <span>Ver historial</span>
                      </button>
                    }
                  </mat-menu>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="columnasVisibles"></tr>
              <tr mat-row *matRowDef="let row; columns: columnasVisibles;"
                  [class.row-pendiente]="row.estado === 'pendiente'"
                  [class.row-programada]="row.estado === 'programada'">
              </tr>
            </table>
          </div>

          <mat-paginator [length]="solicitudesFiltradas().length"
                         [pageSize]="pageSize()"
                         [pageSizeOptions]="[5, 10, 25]"
                         (page)="onPageChange($event)"
                         showFirstLastButtons>
          </mat-paginator>
        }
      </mat-card>

      <!-- Modal de detalle -->
      @if (solicitudSeleccionada()) {
        <div class="modal-overlay" (click)="cerrarDetalle()">
          <mat-card class="modal-detalle" (click)="$event.stopPropagation()">
            <mat-card-header>
              <mat-card-title>
                <mat-icon>description</mat-icon>
                Detalle de Solicitud
              </mat-card-title>
              <button mat-icon-button (click)="cerrarDetalle()">
                <mat-icon>close</mat-icon>
              </button>
            </mat-card-header>
            <mat-card-content>
              <div class="detalle-grid">
                <div class="detalle-item">
                  <label>Estado</label>
                  <span class="badge" [class]="'badge-' + solicitudSeleccionada()!.estado">
                    {{ getEstadoLabel(solicitudSeleccionada()!.estado) }}
                  </span>
                </div>
                <div class="detalle-item">
                  <label>Fecha de creación</label>
                  <span>{{ solicitudSeleccionada()!.fechaCreacion | date:'dd/MM/yyyy HH:mm' }}</span>
                </div>
                <div class="detalle-item full-width">
                  <label>Asignatura</label>
                  <span>{{ solicitudSeleccionada()!.asignatura?.nombre || solicitudSeleccionada()!.asignaturaNombre }} ({{ solicitudSeleccionada()!.asignatura?.codigo || '' }})</span>
                </div>
                <div class="detalle-item full-width">
                  <label>Docente</label>
                  <span>{{ solicitudSeleccionada()!.docente?.nombres || solicitudSeleccionada()!.docenteNombre }} {{ solicitudSeleccionada()!.docente?.apellidos || '' }}</span>
                </div>
                <div class="detalle-item full-width">
                  <label>Tema</label>
                  <span>{{ solicitudSeleccionada()!.tema }}</span>
                </div>
                <div class="detalle-item full-width">
                  <label>Motivo</label>
                  <p>{{ solicitudSeleccionada()!.motivo }}</p>
                </div>
                <div class="detalle-item">
                  <label>Tipo</label>
                  <span>{{ solicitudSeleccionada()!.tipo | titlecase }}</span>
                </div>
                <div class="detalle-item">
                  <label>Modalidad</label>
                  <span>{{ solicitudSeleccionada()!.modalidad | titlecase }}</span>
                </div>
                @if (solicitudSeleccionada()!.tipo === 'grupal' && solicitudSeleccionada()!.participantes) {
                  <div class="detalle-item full-width">
                    <label>Participantes ({{ solicitudSeleccionada()!.participantes!.length }})</label>
                    <div class="participantes-list">
                      @for (p of solicitudSeleccionada()!.participantes; track p.estudianteId) {
                        <mat-chip>{{ p.nombreCompleto }}</mat-chip>
                      }
                    </div>
                  </div>
                }
                @if (solicitudSeleccionada()!.fechaProgramada) {
                  <div class="detalle-item">
                    <label>Fecha programada</label>
                    <span>{{ solicitudSeleccionada()!.fechaProgramada | date:'dd/MM/yyyy' }}</span>
                  </div>
                }
                @if (solicitudSeleccionada()!.horaProgramada) {
                  <div class="detalle-item">
                    <label>Hora</label>
                    <span>{{ solicitudSeleccionada()!.horaProgramada }}</span>
                  </div>
                }
                @if (solicitudSeleccionada()!.espacioAsignado) {
                  <div class="detalle-item full-width">
                    <label>Espacio asignado</label>
                    <span>{{ solicitudSeleccionada()!.espacioAsignado!.nombre }} - {{ solicitudSeleccionada()!.espacioAsignado!.edificio || solicitudSeleccionada()!.espacioAsignado!.ubicacion }}</span>
                  </div>
                }
                @if (solicitudSeleccionada()!.observaciones) {
                  <div class="detalle-item full-width">
                    <label>Observaciones</label>
                    <p>{{ solicitudSeleccionada()!.observaciones }}</p>
                  </div>
                }
                @if (solicitudSeleccionada()!.motivoRechazo) {
                  <div class="detalle-item full-width rechazo">
                    <label>Motivo de rechazo</label>
                    <p>{{ solicitudSeleccionada()!.motivoRechazo }}</p>
                  </div>
                }
              </div>
            </mat-card-content>
            <mat-card-actions align="end">
              <button mat-button (click)="cerrarDetalle()">Cerrar</button>
              @if (solicitudSeleccionada()!.estado === 'pendiente') {
                <button mat-raised-button color="warn" (click)="cancelarSolicitud(solicitudSeleccionada()!)">
                  Cancelar Solicitud
                </button>
              }
            </mat-card-actions>
          </mat-card>
        </div>
      }
    </div>
  `,
  styles: [`
    .mis-solicitudes-container {
      padding: 24px;
      max-width: 1400px;
      margin: 0 auto;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 24px;

      h1 {
        display: flex;
        align-items: center;
        gap: 12px;
        margin: 0;
        color: #1a237e;

        mat-icon {
          font-size: 32px;
          width: 32px;
          height: 32px;
        }
      }

      .subtitle {
        margin: 4px 0 0 44px;
        color: #666;
      }
    }

    .filtros-card {
      margin-bottom: 24px;

      .filtros-grid {
        display: grid;
        grid-template-columns: 2fr 1fr 1fr 1fr auto;
        gap: 16px;
        align-items: center;

        @media (max-width: 1200px) {
          grid-template-columns: 1fr 1fr;
        }

        @media (max-width: 600px) {
          grid-template-columns: 1fr;
        }
      }

      .btn-limpiar {
        height: 56px;
      }
    }

    .estados-resumen {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-bottom: 24px;

      @media (max-width: 900px) {
        grid-template-columns: repeat(2, 1fr);
      }

      @media (max-width: 500px) {
        grid-template-columns: 1fr;
      }

      .estado-card {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 20px;
        border-radius: 12px;
        cursor: pointer;
        transition: transform 0.2s, box-shadow 0.2s;

        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }

        mat-icon {
          font-size: 36px;
          width: 36px;
          height: 36px;
        }

        .estado-info {
          display: flex;
          flex-direction: column;

          .estado-count {
            font-size: 28px;
            font-weight: 700;
          }

          .estado-label {
            font-size: 14px;
            opacity: 0.8;
          }
        }

        &.pendiente {
          background: linear-gradient(135deg, #ff9800, #f57c00);
          color: white;
        }

        &.aceptada {
          background: linear-gradient(135deg, #2196f3, #1976d2);
          color: white;
        }

        &.programada {
          background: linear-gradient(135deg, #9c27b0, #7b1fa2);
          color: white;
        }

        &.completada {
          background: linear-gradient(135deg, #4caf50, #388e3c);
          color: white;
        }
      }
    }

    .tabla-card {
      .loading-container {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 48px;
        gap: 16px;
        color: #666;
      }

      .empty-state {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 48px;
        text-align: center;

        mat-icon {
          font-size: 64px;
          width: 64px;
          height: 64px;
          color: #ccc;
          margin-bottom: 16px;
        }

        h3 {
          margin: 0 0 8px 0;
          color: #333;
        }

        p {
          margin: 0 0 24px 0;
          color: #666;
        }
      }

      .table-container {
        overflow-x: auto;
      }

      table {
        width: 100%;

        .fecha-cell {
          display: flex;
          flex-direction: column;

          .fecha {
            font-weight: 500;
          }

          .hora {
            font-size: 12px;
            color: #666;
          }
        }

        .asignatura-cell {
          display: flex;
          flex-direction: column;

          .nombre {
            font-weight: 500;
          }

          .codigo {
            font-size: 12px;
            color: #666;
          }
        }

        .docente-cell {
          display: flex;
          align-items: center;
          gap: 8px;

          mat-icon {
            font-size: 18px;
            width: 18px;
            height: 18px;
            color: #666;
          }
        }

        .tema-text {
          color: #333;
        }

        .tipo-chip {
          font-size: 12px;

          &.individual {
            background-color: #e3f2fd;
            color: #1976d2;
          }

          &.grupal {
            background-color: #f3e5f5;
            color: #7b1fa2;
          }

          mat-icon {
            font-size: 14px;
            width: 14px;
            height: 14px;
            margin-right: 4px;
          }
        }

        tr.row-pendiente {
          background-color: #fff8e1;
        }

        tr.row-programada {
          background-color: #f3e5f5;
        }
      }
    }

    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 24px;
    }

    .modal-detalle {
      width: 100%;
      max-width: 700px;
      max-height: 90vh;
      overflow-y: auto;

      mat-card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;

        mat-card-title {
          display: flex;
          align-items: center;
          gap: 8px;
        }
      }

      .detalle-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 20px;
        padding: 16px 0;

        .detalle-item {
          &.full-width {
            grid-column: span 2;
          }

          &.rechazo {
            background: #ffebee;
            padding: 12px;
            border-radius: 8px;
            border-left: 4px solid #f44336;
          }

          label {
            display: block;
            font-size: 12px;
            color: #666;
            margin-bottom: 4px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }

          span, p {
            font-size: 14px;
            color: #333;
          }

          p {
            margin: 0;
            line-height: 1.5;
          }

          .participantes-list {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            margin-top: 8px;
          }
        }
      }
    }

    .text-danger {
      color: #f44336 !important;
    }
  `]
})
export class MisSolicitudesComponent implements OnInit {
  private solicitudService = inject(SolicitudService);
  private dataService = inject(DataService);
  private notificacionService = inject(NotificacionService);

  // Signals
  solicitudes = signal<SolicitudRefuerzo[]>([]);
  asignaturas = this.dataService.asignaturas;
  cargando = signal(true);
  solicitudSeleccionada = signal<SolicitudRefuerzo | null>(null);
  pageSize = signal(10);
  pageIndex = signal(0);

  // Filtros
  filtros = {
    busqueda: '',
    estado: '',
    asignatura: '',
    tipo: ''
  };

  columnasVisibles = ['fecha', 'asignatura', 'tema', 'docente', 'tipo', 'estado', 'acciones'];

  // Computed
  solicitudesFiltradas = computed(() => {
    let resultado = this.solicitudes();

    if (this.filtros.busqueda) {
      const busqueda = this.filtros.busqueda.toLowerCase();
      resultado = resultado.filter(s => 
        s.tema.toLowerCase().includes(busqueda) ||
        (s.asignatura?.nombre || s.asignaturaNombre).toLowerCase().includes(busqueda) ||
        (s.docente?.nombres || s.docenteNombre).toLowerCase().includes(busqueda) ||
        (s.docente?.apellidos || '').toLowerCase().includes(busqueda)
      );
    }

    if (this.filtros.estado) {
      resultado = resultado.filter(s => s.estado === this.filtros.estado);
    }

    if (this.filtros.asignatura) {
      resultado = resultado.filter(s => (s.asignatura?.id || s.asignaturaId) === this.filtros.asignatura);
    }

    if (this.filtros.tipo) {
      resultado = resultado.filter(s => s.tipo === this.filtros.tipo);
    }

    return resultado;
  });

  solicitudesPaginadas = computed(() => {
    const inicio = this.pageIndex() * this.pageSize();
    const fin = inicio + this.pageSize();
    return this.solicitudesFiltradas().slice(inicio, fin);
  });

  contadorPorEstado = computed(() => {
    const todas = this.solicitudes();
    return {
      pendiente: todas.filter(s => s.estado === 'pendiente').length,
      aceptada: todas.filter(s => s.estado === 'aceptada').length,
      programada: todas.filter(s => s.estado === 'programada').length,
      completada: todas.filter(s => s.estado === 'completada').length,
      rechazada: todas.filter(s => s.estado === 'rechazada').length,
      cancelada: todas.filter(s => s.estado === 'cancelada').length
    };
  });

  ngOnInit(): void {
    this.cargarSolicitudes();
  }

  cargarSolicitudes(): void {
    this.cargando.set(true);
    // Simular carga
    setTimeout(() => {
      this.solicitudes.set(this.solicitudService.solicitudes());
      this.cargando.set(false);
    }, 500);
  }

  aplicarFiltros(): void {
    this.pageIndex.set(0);
  }

  limpiarFiltros(): void {
    this.filtros = {
      busqueda: '',
      estado: '',
      asignatura: '',
      tipo: ''
    };
    this.pageIndex.set(0);
  }

  filtrarPorEstado(estado: string): void {
    this.filtros.estado = this.filtros.estado === estado ? '' : estado;
    this.pageIndex.set(0);
  }

  ordenar(sort: Sort): void {
    // Implementar ordenamiento si es necesario
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
  }

  verDetalle(solicitud: SolicitudRefuerzo): void {
    this.solicitudSeleccionada.set(solicitud);
  }

  cerrarDetalle(): void {
    this.solicitudSeleccionada.set(null);
  }

  editarSolicitud(solicitud: SolicitudRefuerzo): void {
    this.notificacionService.info('Funcionalidad de edición en desarrollo');
  }

  cancelarSolicitud(solicitud: SolicitudRefuerzo): void {
    if (confirm('¿Estás seguro de que deseas cancelar esta solicitud?')) {
      this.solicitudService.cambiarEstadoSolicitud(solicitud.id, 'cancelada');
      this.notificacionService.exito('Solicitud cancelada correctamente');
      this.cargarSolicitudes();
      this.cerrarDetalle();
    }
  }

  verHorario(solicitud: SolicitudRefuerzo): void {
    this.verDetalle(solicitud);
  }

  verHistorial(solicitud: SolicitudRefuerzo): void {
    this.notificacionService.info('Redirigiendo al historial...');
  }

  getEstadoLabel(estado: EstadoSolicitud): string {
    const labels: Record<EstadoSolicitud, string> = {
      'pendiente': 'Pendiente',
      'aceptada': 'Aceptada',
      'rechazada': 'Rechazada',
      'programada': 'Programada',
      'completada': 'Completada',
      'cancelada': 'Cancelada',
      'realizada': 'Realizada',
      'reprogramada': 'Reprogramada',
      'espera_espacio': 'Esperando Espacio'
    };
    return labels[estado];
  }
}
