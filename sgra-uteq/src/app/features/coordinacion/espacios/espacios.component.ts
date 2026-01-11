import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatDividerModule } from '@angular/material/divider';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { EspacioService } from '../../../core/services/espacio.service';
import { NotificacionService } from '../../../core/services/notificacion.service';
import { EspacioFisico, TipoEspacio } from '../../../core/models/usuario.model';

@Component({
  selector: 'app-gestion-espacios',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatChipsModule,
    MatTooltipModule,
    MatDialogModule,
    MatSlideToggleModule,
    MatDividerModule,
    MatPaginatorModule,
    MatSortModule,
    MatTabsModule,
    MatProgressBarModule
  ],
  template: `
    <div class="espacios-container">
      <!-- Header -->
      <div class="page-header">
        <div class="header-content">
          <h1>
            <mat-icon>meeting_room</mat-icon>
            Gestión de Espacios Físicos
          </h1>
          <p class="subtitle">Administra aulas, laboratorios y salas para sesiones de refuerzo</p>
        </div>
        <button mat-raised-button color="primary" (click)="abrirModalCrear()">
          <mat-icon>add</mat-icon>
          Nuevo Espacio
        </button>
      </div>

      <!-- Estadísticas rápidas -->
      <div class="stats-row">
        <mat-card class="stat-card">
          <mat-icon>meeting_room</mat-icon>
          <div class="stat-info">
            <span class="valor">{{ estadisticas().total }}</span>
            <span class="label">Total Espacios</span>
          </div>
        </mat-card>
        <mat-card class="stat-card disponibles">
          <mat-icon>check_circle</mat-icon>
          <div class="stat-info">
            <span class="valor">{{ estadisticas().disponibles }}</span>
            <span class="label">Disponibles</span>
          </div>
        </mat-card>
        <mat-card class="stat-card ocupados">
          <mat-icon>event_busy</mat-icon>
          <div class="stat-info">
            <span class="valor">{{ estadisticas().ocupados }}</span>
            <span class="label">En uso</span>
          </div>
        </mat-card>
        <mat-card class="stat-card capacidad">
          <mat-icon>groups</mat-icon>
          <div class="stat-info">
            <span class="valor">{{ estadisticas().capacidadTotal }}</span>
            <span class="label">Capacidad Total</span>
          </div>
        </mat-card>
      </div>

      <!-- Filtros y búsqueda -->
      <mat-card class="filtros-card">
        <mat-card-content>
          <div class="filtros-grid">
            <mat-form-field appearance="outline">
              <mat-label>Buscar espacio</mat-label>
              <input matInput [(ngModel)]="filtros.busqueda" 
                     placeholder="Nombre, edificio..."
                     (ngModelChange)="aplicarFiltros()">
              <mat-icon matSuffix>search</mat-icon>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Tipo</mat-label>
              <mat-select [(ngModel)]="filtros.tipo" (ngModelChange)="aplicarFiltros()">
                <mat-option value="">Todos</mat-option>
                <mat-option value="aula">Aula</mat-option>
                <mat-option value="laboratorio">Laboratorio</mat-option>
                <mat-option value="sala_reuniones">Sala de Reuniones</mat-option>
                <mat-option value="biblioteca">Biblioteca</mat-option>
                <mat-option value="auditorio">Auditorio</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Edificio</mat-label>
              <mat-select [(ngModel)]="filtros.edificio" (ngModelChange)="aplicarFiltros()">
                <mat-option value="">Todos</mat-option>
                @for (edificio of edificios(); track edificio) {
                  <mat-option [value]="edificio">{{ edificio }}</mat-option>
                }
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Estado</mat-label>
              <mat-select [(ngModel)]="filtros.disponible" (ngModelChange)="aplicarFiltros()">
                <mat-option value="">Todos</mat-option>
                <mat-option value="true">Disponible</mat-option>
                <mat-option value="false">No disponible</mat-option>
              </mat-select>
            </mat-form-field>

            <button mat-stroked-button (click)="limpiarFiltros()">
              <mat-icon>clear_all</mat-icon>
              Limpiar
            </button>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Tabs de vista -->
      <mat-tab-group>
        <mat-tab>
          <ng-template mat-tab-label>
            <mat-icon>grid_view</mat-icon>
            Vista de Tarjetas
          </ng-template>
          <ng-template matTabContent>
            <div class="espacios-grid">
              @for (espacio of espaciosFiltrados(); track espacio.id) {
                <mat-card class="espacio-card" [class.no-disponible]="!espacio.disponible">
                  <div class="espacio-header">
                    <div class="espacio-tipo">
                      <mat-icon>{{ getIconoTipo(espacio.tipo) }}</mat-icon>
                      <span>{{ getTipoLabel(espacio.tipo) }}</span>
                    </div>
                    <mat-slide-toggle [checked]="espacio.disponible"
                                      (change)="toggleDisponibilidad(espacio)"
                                      matTooltip="Disponibilidad">
                    </mat-slide-toggle>
                  </div>
                  
                  <mat-card-content>
                    <h3 class="espacio-nombre">{{ espacio.nombre }}</h3>
                    <p class="espacio-edificio">
                      <mat-icon>location_on</mat-icon>
                      {{ espacio.edificio }}
                    </p>
                    
                    <div class="espacio-detalles">
                      <div class="detalle">
                        <mat-icon>groups</mat-icon>
                        <span>{{ espacio.capacidad }} personas</span>
                      </div>
                      @if (espacio.recursos && espacio.recursos.length > 0) {
                        <div class="recursos">
                          @for (recurso of espacio.recursos.slice(0, 3); track recurso) {
                            <mat-chip>{{ recurso }}</mat-chip>
                          }
                          @if (espacio.recursos.length > 3) {
                            <mat-chip>+{{ espacio.recursos.length - 3 }}</mat-chip>
                          }
                        </div>
                      }
                    </div>

                    <div class="ocupacion-bar">
                      <div class="ocupacion-header">
                        <span>Ocupación hoy</span>
                        <span>{{ getOcupacionHoy(espacio) }}%</span>
                      </div>
                      <mat-progress-bar mode="determinate" 
                                        [value]="getOcupacionHoy(espacio)"
                                        [color]="getOcupacionHoy(espacio) > 80 ? 'warn' : 'primary'">
                      </mat-progress-bar>
                    </div>
                  </mat-card-content>

                  <mat-card-actions>
                    <button mat-button (click)="verReservas(espacio)">
                      <mat-icon>event</mat-icon>
                      Reservas
                    </button>
                    <button mat-button (click)="editarEspacio(espacio)">
                      <mat-icon>edit</mat-icon>
                      Editar
                    </button>
                    <button mat-icon-button color="warn" (click)="eliminarEspacio(espacio)"
                            matTooltip="Eliminar">
                      <mat-icon>delete</mat-icon>
                    </button>
                  </mat-card-actions>
                </mat-card>
              }
            </div>
          </ng-template>
        </mat-tab>

        <mat-tab>
          <ng-template mat-tab-label>
            <mat-icon>list</mat-icon>
            Vista de Tabla
          </ng-template>
          <ng-template matTabContent>
            <mat-card class="tabla-card">
              <table mat-table [dataSource]="espaciosFiltrados()">
                <ng-container matColumnDef="nombre">
                  <th mat-header-cell *matHeaderCellDef>Nombre</th>
                  <td mat-cell *matCellDef="let espacio">
                    <div class="nombre-cell">
                      <mat-icon>{{ getIconoTipo(espacio.tipo) }}</mat-icon>
                      <span>{{ espacio.nombre }}</span>
                    </div>
                  </td>
                </ng-container>

                <ng-container matColumnDef="tipo">
                  <th mat-header-cell *matHeaderCellDef>Tipo</th>
                  <td mat-cell *matCellDef="let espacio">
                    {{ getTipoLabel(espacio.tipo) }}
                  </td>
                </ng-container>

                <ng-container matColumnDef="edificio">
                  <th mat-header-cell *matHeaderCellDef>Edificio</th>
                  <td mat-cell *matCellDef="let espacio">{{ espacio.edificio }}</td>
                </ng-container>

                <ng-container matColumnDef="capacidad">
                  <th mat-header-cell *matHeaderCellDef>Capacidad</th>
                  <td mat-cell *matCellDef="let espacio">{{ espacio.capacidad }}</td>
                </ng-container>

                <ng-container matColumnDef="disponible">
                  <th mat-header-cell *matHeaderCellDef>Estado</th>
                  <td mat-cell *matCellDef="let espacio">
                    <span class="badge" [class.badge-disponible]="espacio.disponible"
                          [class.badge-no-disponible]="!espacio.disponible">
                      {{ espacio.disponible ? 'Disponible' : 'No disponible' }}
                    </span>
                  </td>
                </ng-container>

                <ng-container matColumnDef="acciones">
                  <th mat-header-cell *matHeaderCellDef>Acciones</th>
                  <td mat-cell *matCellDef="let espacio">
                    <button mat-icon-button (click)="editarEspacio(espacio)" matTooltip="Editar">
                      <mat-icon>edit</mat-icon>
                    </button>
                    <button mat-icon-button (click)="verReservas(espacio)" matTooltip="Ver reservas">
                      <mat-icon>event</mat-icon>
                    </button>
                    <button mat-icon-button color="warn" (click)="eliminarEspacio(espacio)" 
                            matTooltip="Eliminar">
                      <mat-icon>delete</mat-icon>
                    </button>
                  </td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="columnasTabla"></tr>
                <tr mat-row *matRowDef="let row; columns: columnasTabla;"></tr>
              </table>

              <mat-paginator [pageSize]="10" [pageSizeOptions]="[5, 10, 25]" showFirstLastButtons>
              </mat-paginator>
            </mat-card>
          </ng-template>
        </mat-tab>
      </mat-tab-group>

      <!-- Modal crear/editar espacio -->
      @if (modalAbierto()) {
        <div class="modal-overlay" (click)="cerrarModal()">
          <mat-card class="modal-espacio" (click)="$event.stopPropagation()">
            <mat-card-header>
              <mat-card-title>
                <mat-icon>{{ espacioEditar() ? 'edit' : 'add' }}</mat-icon>
                {{ espacioEditar() ? 'Editar' : 'Nuevo' }} Espacio
              </mat-card-title>
              <button mat-icon-button (click)="cerrarModal()">
                <mat-icon>close</mat-icon>
              </button>
            </mat-card-header>
            <mat-card-content>
              <form [formGroup]="espacioForm" class="espacio-form">
                <div class="form-row">
                  <mat-form-field appearance="outline">
                    <mat-label>Nombre del espacio</mat-label>
                    <input matInput formControlName="nombre" placeholder="Ej: Aula 101">
                    <mat-error *ngIf="espacioForm.get('nombre')?.hasError('required')">
                      El nombre es requerido
                    </mat-error>
                  </mat-form-field>

                  <mat-form-field appearance="outline">
                    <mat-label>Tipo</mat-label>
                    <mat-select formControlName="tipo">
                      <mat-option value="aula">Aula</mat-option>
                      <mat-option value="laboratorio">Laboratorio</mat-option>
                      <mat-option value="sala_reuniones">Sala de Reuniones</mat-option>
                      <mat-option value="biblioteca">Biblioteca</mat-option>
                      <mat-option value="auditorio">Auditorio</mat-option>
                    </mat-select>
                  </mat-form-field>
                </div>

                <div class="form-row">
                  <mat-form-field appearance="outline">
                    <mat-label>Edificio</mat-label>
                    <input matInput formControlName="edificio" placeholder="Ej: Bloque A">
                  </mat-form-field>

                  <mat-form-field appearance="outline">
                    <mat-label>Capacidad</mat-label>
                    <input matInput type="number" formControlName="capacidad" min="1">
                    <mat-icon matSuffix>groups</mat-icon>
                  </mat-form-field>
                </div>

                <div class="form-row">
                  <mat-form-field appearance="outline">
                    <mat-label>Piso</mat-label>
                    <input matInput formControlName="piso" placeholder="Ej: 2">
                  </mat-form-field>

                  <mat-slide-toggle formControlName="disponible">
                    Disponible para reservas
                  </mat-slide-toggle>
                </div>

                <div class="recursos-section">
                  <h4>Recursos disponibles</h4>
                  <div class="recursos-checkboxes">
                    <mat-checkbox formControlName="tieneProyector">Proyector</mat-checkbox>
                    <mat-checkbox formControlName="tienePizarra">Pizarra</mat-checkbox>
                    <mat-checkbox formControlName="tieneComputadoras">Computadoras</mat-checkbox>
                    <mat-checkbox formControlName="tieneAireAcondicionado">Aire Acondicionado</mat-checkbox>
                    <mat-checkbox formControlName="tieneWifi">WiFi</mat-checkbox>
                    <mat-checkbox formControlName="tieneVideoconferencia">Videoconferencia</mat-checkbox>
                  </div>
                </div>

                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Observaciones</mat-label>
                  <textarea matInput formControlName="observaciones" rows="2"
                            placeholder="Notas adicionales sobre el espacio..."></textarea>
                </mat-form-field>
              </form>
            </mat-card-content>
            <mat-card-actions align="end">
              <button mat-button (click)="cerrarModal()">Cancelar</button>
              <button mat-raised-button color="primary" 
                      [disabled]="!espacioForm.valid"
                      (click)="guardarEspacio()">
                <mat-icon>save</mat-icon>
                Guardar
              </button>
            </mat-card-actions>
          </mat-card>
        </div>
      }
    </div>
  `,
  styles: [`
    .espacios-container {
      padding: 24px;
      max-width: 1600px;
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

    .stats-row {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
      margin-bottom: 24px;

      @media (max-width: 900px) {
        grid-template-columns: repeat(2, 1fr);
      }

      .stat-card {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 20px;
        border-radius: 12px;

        mat-icon {
          font-size: 32px;
          width: 32px;
          height: 32px;
          color: #3f51b5;
        }

        .stat-info {
          display: flex;
          flex-direction: column;

          .valor {
            font-size: 28px;
            font-weight: 700;
            color: #1a237e;
          }

          .label {
            font-size: 13px;
            color: #666;
          }
        }

        &.disponibles mat-icon { color: #4caf50; }
        &.ocupados mat-icon { color: #ff9800; }
        &.capacidad mat-icon { color: #9c27b0; }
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
    }

    .espacios-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 24px;
      padding: 24px 0;
    }

    .espacio-card {
      border-radius: 16px;
      transition: all 0.3s;

      &:hover {
        box-shadow: 0 8px 24px rgba(0,0,0,0.12);
      }

      &.no-disponible {
        opacity: 0.7;
        background: #fafafa;
      }

      .espacio-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 16px 16px 0;

        .espacio-tipo {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #3f51b5;

          mat-icon {
            font-size: 20px;
            width: 20px;
            height: 20px;
          }

          span {
            font-size: 13px;
            font-weight: 500;
          }
        }
      }

      mat-card-content {
        padding: 16px;

        .espacio-nombre {
          margin: 0 0 8px 0;
          font-size: 18px;
        }

        .espacio-edificio {
          display: flex;
          align-items: center;
          gap: 4px;
          margin: 0 0 16px 0;
          color: #666;

          mat-icon {
            font-size: 16px;
            width: 16px;
            height: 16px;
          }
        }

        .espacio-detalles {
          .detalle {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 12px;
            color: #666;

            mat-icon {
              font-size: 18px;
              width: 18px;
              height: 18px;
            }
          }

          .recursos {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
            margin-bottom: 12px;

            mat-chip {
              font-size: 11px;
              min-height: 24px;
            }
          }
        }

        .ocupacion-bar {
          .ocupacion-header {
            display: flex;
            justify-content: space-between;
            font-size: 12px;
            color: #666;
            margin-bottom: 4px;
          }
        }
      }

      mat-card-actions {
        padding: 8px 16px;
        gap: 4px;
      }
    }

    .tabla-card {
      margin: 24px 0;
      border-radius: 12px;

      table {
        width: 100%;

        .nombre-cell {
          display: flex;
          align-items: center;
          gap: 8px;

          mat-icon {
            color: #3f51b5;
          }
        }
      }

      .badge-disponible {
        background: #e8f5e9;
        color: #2e7d32;
      }

      .badge-no-disponible {
        background: #ffebee;
        color: #c62828;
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

    .modal-espacio {
      width: 100%;
      max-width: 600px;
      max-height: 90vh;
      overflow-y: auto;
      border-radius: 16px;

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

      .espacio-form {
        padding: 16px 0;

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin-bottom: 8px;

          @media (max-width: 500px) {
            grid-template-columns: 1fr;
          }
        }

        .recursos-section {
          margin: 16px 0;

          h4 {
            margin: 0 0 12px 0;
            color: #666;
          }

          .recursos-checkboxes {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 8px;

            @media (max-width: 500px) {
              grid-template-columns: repeat(2, 1fr);
            }
          }
        }

        .full-width {
          width: 100%;
        }
      }

      mat-card-actions {
        padding: 16px;
        gap: 8px;
      }
    }
  `]
})
export class GestionEspaciosComponent implements OnInit {
  private espacioService = inject(EspacioService);
  private notificacionService = inject(NotificacionService);
  private fb = inject(FormBuilder);

  // Estado
  modalAbierto = signal(false);
  espacioEditar = signal<EspacioFisico | null>(null);
  columnasTabla = ['nombre', 'tipo', 'edificio', 'capacidad', 'disponible', 'acciones'];

  // Filtros
  filtros = {
    busqueda: '',
    tipo: '',
    edificio: '',
    disponible: ''
  };

  // Formulario
  espacioForm: FormGroup;

  // Datos
  espacios = this.espacioService.espacios;

  // Computed
  edificios = computed(() => {
    const set = new Set(this.espacios().map(e => e.edificio));
    return Array.from(set);
  });

  espaciosFiltrados = computed(() => {
    let resultado = this.espacios();

    if (this.filtros.busqueda) {
      const busqueda = this.filtros.busqueda.toLowerCase();
      resultado = resultado.filter(e =>
        e.nombre.toLowerCase().includes(busqueda) ||
        (e.edificio?.toLowerCase() || '').includes(busqueda)
      );
    }

    if (this.filtros.tipo) {
      resultado = resultado.filter(e => e.tipo === this.filtros.tipo);
    }

    if (this.filtros.edificio) {
      resultado = resultado.filter(e => e.edificio === this.filtros.edificio);
    }

    if (this.filtros.disponible !== '') {
      const disponible = this.filtros.disponible === 'true';
      resultado = resultado.filter(e => e.disponible === disponible);
    }

    return resultado;
  });

  estadisticas = computed(() => {
    const todos = this.espacios();
    return {
      total: todos.length,
      disponibles: todos.filter(e => e.disponible).length,
      ocupados: todos.filter(e => !e.disponible).length,
      capacidadTotal: todos.reduce((sum, e) => sum + e.capacidad, 0)
    };
  });

  constructor() {
    this.espacioForm = this.fb.group({
      nombre: ['', Validators.required],
      tipo: ['aula', Validators.required],
      edificio: ['', Validators.required],
      capacidad: [30, [Validators.required, Validators.min(1)]],
      piso: [''],
      disponible: [true],
      tieneProyector: [false],
      tienePizarra: [true],
      tieneComputadoras: [false],
      tieneAireAcondicionado: [false],
      tieneWifi: [true],
      tieneVideoconferencia: [false],
      observaciones: ['']
    });
  }

  ngOnInit(): void {}

  aplicarFiltros(): void {}

  limpiarFiltros(): void {
    this.filtros = {
      busqueda: '',
      tipo: '',
      edificio: '',
      disponible: ''
    };
  }

  getIconoTipo(tipo: TipoEspacio): string {
    const iconos: Record<TipoEspacio, string> = {
      'aula': 'class',
      'laboratorio': 'computer',
      'sala_reuniones': 'meeting_room',
      'biblioteca': 'local_library',
      'auditorio': 'theater_comedy'
    };
    return iconos[tipo] || 'room';
  }

  getTipoLabel(tipo: TipoEspacio): string {
    const labels: Record<TipoEspacio, string> = {
      'aula': 'Aula',
      'laboratorio': 'Laboratorio',
      'sala_reuniones': 'Sala de Reuniones',
      'biblioteca': 'Biblioteca',
      'auditorio': 'Auditorio'
    };
    return labels[tipo] || tipo;
  }

  getOcupacionHoy(espacio: EspacioFisico): number {
    // Simular ocupación
    return Math.floor(Math.random() * 60) + 20;
  }

  toggleDisponibilidad(espacio: EspacioFisico): void {
    this.espacioService.toggleDisponibilidad(espacio.id);
    this.notificacionService.exito(
      `Espacio ${espacio.disponible ? 'deshabilitado' : 'habilitado'} correctamente`
    );
  }

  abrirModalCrear(): void {
    this.espacioEditar.set(null);
    this.espacioForm.reset({
      tipo: 'aula',
      capacidad: 30,
      disponible: true,
      tienePizarra: true,
      tieneWifi: true
    });
    this.modalAbierto.set(true);
  }

  editarEspacio(espacio: EspacioFisico): void {
    this.espacioEditar.set(espacio);
    this.espacioForm.patchValue({
      nombre: espacio.nombre,
      tipo: espacio.tipo,
      edificio: espacio.edificio,
      capacidad: espacio.capacidad,
      disponible: espacio.disponible,
      tieneProyector: espacio.recursos?.includes('Proyector'),
      tienePizarra: espacio.recursos?.includes('Pizarra'),
      tieneComputadoras: espacio.recursos?.includes('Computadoras'),
      tieneAireAcondicionado: espacio.recursos?.includes('Aire Acondicionado'),
      tieneWifi: espacio.recursos?.includes('WiFi'),
      tieneVideoconferencia: espacio.recursos?.includes('Videoconferencia')
    });
    this.modalAbierto.set(true);
  }

  cerrarModal(): void {
    this.modalAbierto.set(false);
    this.espacioEditar.set(null);
  }

  guardarEspacio(): void {
    if (this.espacioForm.valid) {
      const formValue = this.espacioForm.value;
      
      // Construir lista de recursos
      const recursos: string[] = [];
      if (formValue.tieneProyector) recursos.push('Proyector');
      if (formValue.tienePizarra) recursos.push('Pizarra');
      if (formValue.tieneComputadoras) recursos.push('Computadoras');
      if (formValue.tieneAireAcondicionado) recursos.push('Aire Acondicionado');
      if (formValue.tieneWifi) recursos.push('WiFi');
      if (formValue.tieneVideoconferencia) recursos.push('Videoconferencia');

      const espacio: EspacioFisico = {
        id: this.espacioEditar()?.id || Date.now().toString(),
        codigo: this.espacioEditar()?.codigo || 'ESP-' + Date.now(),
        nombre: formValue.nombre,
        tipo: formValue.tipo,
        edificio: formValue.edificio,
        capacidad: formValue.capacidad,
        ubicacion: formValue.edificio || 'Sin ubicación',
        disponible: formValue.disponible,
        recursos
      };

      if (this.espacioEditar()) {
        // Actualizar
        this.notificacionService.exito('Espacio actualizado correctamente');
      } else {
        // Crear
        this.espacioService.agregarEspacio(espacio);
        this.notificacionService.exito('Espacio creado correctamente');
      }

      this.cerrarModal();
    }
  }

  eliminarEspacio(espacio: EspacioFisico): void {
    if (confirm(`¿Estás seguro de eliminar el espacio "${espacio.nombre}"?`)) {
      this.espacioService.eliminarEspacio(espacio.id);
      this.notificacionService.exito('Espacio eliminado correctamente');
    }
  }

  verReservas(espacio: EspacioFisico): void {
    this.notificacionService.info(`Ver reservas de ${espacio.nombre}`);
  }
}
