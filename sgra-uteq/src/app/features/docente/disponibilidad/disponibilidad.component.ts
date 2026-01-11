import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

import { DataService } from '../../../core/services/data.service';
import { NotificacionService } from '../../../core/services/notificacion.service';
import { DisponibilidadDocente, BloqueHorario, BLOQUES_HORARIOS, DIAS_SEMANA } from '../../../core/models/usuario.model';

interface SlotHorario {
  dia: string;
  bloque: BloqueHorario;
  disponible: boolean;
  reservado: boolean;
}

@Component({
  selector: 'app-disponibilidad',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatCheckboxModule,
    MatTooltipModule,
    MatSnackBarModule,
    MatDividerModule,
    MatSlideToggleModule
  ],
  template: `
    <div class="disponibilidad-container">
      <!-- Header -->
      <div class="page-header">
        <div class="header-content">
          <h1>
            <mat-icon>schedule</mat-icon>
            Gestión de Disponibilidad
          </h1>
          <p class="subtitle">Define tus horarios disponibles para sesiones de refuerzo académico</p>
        </div>
        <div class="header-actions">
          <button mat-stroked-button (click)="limpiarTodo()">
            <mat-icon>clear_all</mat-icon>
            Limpiar Todo
          </button>
          <button mat-raised-button color="primary" (click)="guardarDisponibilidad()" 
                  [disabled]="!hayCambios()">
            <mat-icon>save</mat-icon>
            Guardar Cambios
          </button>
        </div>
      </div>

      <!-- Instrucciones -->
      <mat-card class="instrucciones-card">
        <mat-card-content>
          <div class="instrucciones-content">
            <mat-icon color="primary">info</mat-icon>
            <div>
              <p><strong>Instrucciones:</strong> Haz clic en las celdas para marcar o desmarcar tu disponibilidad. 
                Los horarios marcados en verde estarán disponibles para que los estudiantes soliciten sesiones de refuerzo.</p>
              <p class="nota">Los horarios ya reservados para sesiones aparecen en color morado y no pueden modificarse.</p>
            </div>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Leyenda -->
      <div class="leyenda">
        <div class="leyenda-item">
          <div class="leyenda-color disponible"></div>
          <span>Disponible</span>
        </div>
        <div class="leyenda-item">
          <div class="leyenda-color no-disponible"></div>
          <span>No disponible</span>
        </div>
        <div class="leyenda-item">
          <div class="leyenda-color reservado"></div>
          <span>Sesión programada</span>
        </div>
      </div>

      <!-- Acciones rápidas -->
      <mat-card class="acciones-rapidas">
        <mat-card-content>
          <div class="acciones-grid">
            <div class="accion">
              <span>Selección rápida por día:</span>
              <div class="dias-buttons">
                @for (dia of diasSemana; track dia) {
                  <button mat-stroked-button (click)="toggleDia(dia)" 
                          [class.selected]="diaCompleto(dia)">
                    {{ dia.slice(0, 3) }}
                  </button>
                }
              </div>
            </div>
            <mat-divider vertical></mat-divider>
            <div class="accion">
              <span>Selección por bloque horario:</span>
              <mat-form-field appearance="outline">
                <mat-label>Seleccionar bloque</mat-label>
                <mat-select (selectionChange)="toggleBloque($event.value)">
                  @for (bloque of bloquesHorarios; track bloque.id) {
                    <mat-option [value]="bloque.id">
                      {{ bloque.horaInicio }} - {{ bloque.horaFin }}
                    </mat-option>
                  }
                </mat-select>
              </mat-form-field>
            </div>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Grilla de horarios -->
      <mat-card class="horarios-card">
        <mat-card-content>
          <div class="horarios-grid-wrapper">
            <div class="horarios-grid">
              <!-- Header con días -->
              <div class="grid-header">
                <div class="hora-label"></div>
                @for (dia of diasSemana; track dia) {
                  <div class="dia-header">
                    <span class="dia-nombre">{{ dia }}</span>
                    <span class="dia-count">{{ contarDisponiblesPorDia(dia) }} slots</span>
                  </div>
                }
              </div>

              <!-- Filas con bloques horarios -->
              @for (bloque of bloquesHorarios; track bloque.id) {
                <div class="grid-row">
                  <div class="hora-label">
                    <span class="hora-inicio">{{ bloque.horaInicio }}</span>
                    <span class="hora-fin">{{ bloque.horaFin }}</span>
                  </div>
                  @for (dia of diasSemana; track dia) {
                    <div class="slot-cell" 
                         [class.disponible]="isDisponible(dia, bloque)"
                         [class.reservado]="isReservado(dia, bloque)"
                         [class.no-disponible]="!isDisponible(dia, bloque) && !isReservado(dia, bloque)"
                         (click)="toggleSlot(dia, bloque)"
                         [matTooltip]="getTooltip(dia, bloque)">
                      @if (isDisponible(dia, bloque)) {
                        <mat-icon>check</mat-icon>
                      } @else if (isReservado(dia, bloque)) {
                        <mat-icon>event_busy</mat-icon>
                      }
                    </div>
                  }
                </div>
              }
            </div>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Resumen -->
      <mat-card class="resumen-card">
        <mat-card-header>
          <mat-card-title>
            <mat-icon>summarize</mat-icon>
            Resumen de Disponibilidad
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div class="resumen-grid">
            <div class="resumen-item">
              <mat-icon color="primary">schedule</mat-icon>
              <div class="resumen-info">
                <span class="valor">{{ totalDisponibles() }}</span>
                <span class="label">Slots disponibles</span>
              </div>
            </div>
            <div class="resumen-item">
              <mat-icon color="accent">event</mat-icon>
              <div class="resumen-info">
                <span class="valor">{{ totalReservados() }}</span>
                <span class="label">Sesiones programadas</span>
              </div>
            </div>
            <div class="resumen-item">
              <mat-icon>access_time</mat-icon>
              <div class="resumen-info">
                <span class="valor">{{ horasSemanales() }}</span>
                <span class="label">Horas semanales</span>
              </div>
            </div>
            <div class="resumen-item">
              <mat-icon color="primary">today</mat-icon>
              <div class="resumen-info">
                <span class="valor">{{ diasConDisponibilidad() }}</span>
                <span class="label">Días con disponibilidad</span>
              </div>
            </div>
          </div>

          <mat-divider></mat-divider>

          <div class="distribucion-semanal">
            <h4>Distribución semanal</h4>
            <div class="barras-container">
              @for (dia of diasSemana; track dia) {
                <div class="barra-dia">
                  <div class="barra-label">{{ dia.slice(0, 3) }}</div>
                  <div class="barra-track">
                    <div class="barra-fill" 
                         [style.width.%]="getPorcentajeDia(dia)">
                    </div>
                  </div>
                  <div class="barra-count">{{ contarDisponiblesPorDia(dia) }}</div>
                </div>
              }
            </div>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Configuración adicional -->
      <mat-card class="config-card">
        <mat-card-header>
          <mat-card-title>
            <mat-icon>settings</mat-icon>
            Configuración Adicional
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div class="config-options">
            <div class="config-option">
              <mat-slide-toggle [(ngModel)]="configuracion.permitirGrupales">
                Permitir sesiones grupales
              </mat-slide-toggle>
              <p class="config-desc">Los estudiantes podrán solicitar sesiones grupales en mis horarios</p>
            </div>
            <div class="config-option">
              <mat-slide-toggle [(ngModel)]="configuracion.permitirVirtuales">
                Permitir sesiones virtuales
              </mat-slide-toggle>
              <p class="config-desc">Los estudiantes podrán solicitar sesiones en modalidad virtual</p>
            </div>
            <div class="config-option">
              <mat-form-field appearance="outline">
                <mat-label>Duración máxima por sesión</mat-label>
                <mat-select [(ngModel)]="configuracion.duracionMaxima">
                  <mat-option [value]="1">1 hora</mat-option>
                  <mat-option [value]="2">2 horas</mat-option>
                  <mat-option [value]="3">3 horas</mat-option>
                </mat-select>
              </mat-form-field>
            </div>
            <div class="config-option">
              <mat-form-field appearance="outline">
                <mat-label>Máximo de sesiones por semana</mat-label>
                <mat-select [(ngModel)]="configuracion.maxSesionesSemana">
                  <mat-option [value]="5">5 sesiones</mat-option>
                  <mat-option [value]="10">10 sesiones</mat-option>
                  <mat-option [value]="15">15 sesiones</mat-option>
                  <mat-option [value]="20">20 sesiones</mat-option>
                </mat-select>
              </mat-form-field>
            </div>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .disponibilidad-container {
      padding: 24px;
      max-width: 1400px;
      margin: 0 auto;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 24px;
      flex-wrap: wrap;
      gap: 16px;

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

      .header-actions {
        display: flex;
        gap: 12px;
      }
    }

    .instrucciones-card {
      margin-bottom: 24px;
      background: #e8eaf6;
      border-left: 4px solid #3f51b5;

      .instrucciones-content {
        display: flex;
        gap: 16px;
        align-items: flex-start;

        mat-icon {
          font-size: 24px;
          flex-shrink: 0;
        }

        p {
          margin: 0 0 8px 0;

          &.nota {
            font-size: 13px;
            color: #666;
            margin-bottom: 0;
          }
        }
      }
    }

    .leyenda {
      display: flex;
      gap: 24px;
      margin-bottom: 24px;
      padding: 16px;
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);

      .leyenda-item {
        display: flex;
        align-items: center;
        gap: 8px;

        .leyenda-color {
          width: 24px;
          height: 24px;
          border-radius: 4px;

          &.disponible {
            background: linear-gradient(135deg, #4caf50, #66bb6a);
          }

          &.no-disponible {
            background: #e0e0e0;
          }

          &.reservado {
            background: linear-gradient(135deg, #9c27b0, #ab47bc);
          }
        }

        span {
          font-size: 14px;
          color: #666;
        }
      }
    }

    .acciones-rapidas {
      margin-bottom: 24px;

      .acciones-grid {
        display: flex;
        align-items: center;
        gap: 24px;
        flex-wrap: wrap;

        .accion {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;

          span {
            font-size: 14px;
            color: #666;
          }

          .dias-buttons {
            display: flex;
            gap: 8px;

            button {
              min-width: 48px;

              &.selected {
                background: #3f51b5;
                color: white;
              }
            }
          }
        }

        mat-divider {
          height: 40px;
        }
      }
    }

    .horarios-card {
      margin-bottom: 24px;

      .horarios-grid-wrapper {
        overflow-x: auto;
      }

      .horarios-grid {
        min-width: 700px;

        .grid-header {
          display: grid;
          grid-template-columns: 80px repeat(5, 1fr);
          gap: 4px;
          margin-bottom: 8px;

          .dia-header {
            display: flex;
            flex-direction: column;
            align-items: center;
            padding: 12px 8px;
            background: #1a237e;
            color: white;
            border-radius: 8px;

            .dia-nombre {
              font-weight: 600;
            }

            .dia-count {
              font-size: 11px;
              opacity: 0.8;
            }
          }
        }

        .grid-row {
          display: grid;
          grid-template-columns: 80px repeat(5, 1fr);
          gap: 4px;
          margin-bottom: 4px;

          .hora-label {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            padding: 8px;
            background: #f5f5f5;
            border-radius: 8px;

            .hora-inicio {
              font-weight: 600;
              font-size: 14px;
              color: #333;
            }

            .hora-fin {
              font-size: 11px;
              color: #999;
            }
          }

          .slot-cell {
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 16px;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.2s;

            &.disponible {
              background: linear-gradient(135deg, #4caf50, #66bb6a);
              color: white;

              &:hover {
                transform: scale(1.05);
                box-shadow: 0 4px 12px rgba(76, 175, 80, 0.4);
              }
            }

            &.no-disponible {
              background: #f5f5f5;

              &:hover {
                background: #e8f5e9;
              }
            }

            &.reservado {
              background: linear-gradient(135deg, #9c27b0, #ab47bc);
              color: white;
              cursor: not-allowed;
            }

            mat-icon {
              font-size: 20px;
              width: 20px;
              height: 20px;
            }
          }
        }
      }
    }

    .resumen-card {
      margin-bottom: 24px;

      mat-card-title {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .resumen-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 24px;
        padding: 16px 0;

        @media (max-width: 900px) {
          grid-template-columns: repeat(2, 1fr);
        }

        .resumen-item {
          display: flex;
          align-items: center;
          gap: 16px;

          mat-icon {
            font-size: 32px;
            width: 32px;
            height: 32px;
          }

          .resumen-info {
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
        }
      }

      mat-divider {
        margin: 16px 0;
      }

      .distribucion-semanal {
        h4 {
          margin: 0 0 16px 0;
          color: #333;
        }

        .barras-container {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .barra-dia {
          display: grid;
          grid-template-columns: 50px 1fr 40px;
          align-items: center;
          gap: 12px;

          .barra-label {
            font-weight: 500;
            color: #666;
          }

          .barra-track {
            height: 24px;
            background: #f5f5f5;
            border-radius: 12px;
            overflow: hidden;

            .barra-fill {
              height: 100%;
              background: linear-gradient(90deg, #3f51b5, #5c6bc0);
              border-radius: 12px;
              transition: width 0.3s;
            }
          }

          .barra-count {
            font-weight: 600;
            color: #1a237e;
            text-align: right;
          }
        }
      }
    }

    .config-card {
      mat-card-title {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .config-options {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 24px;
        padding: 16px 0;

        @media (max-width: 700px) {
          grid-template-columns: 1fr;
        }

        .config-option {
          .config-desc {
            margin: 8px 0 0 0;
            font-size: 13px;
            color: #666;
          }

          mat-form-field {
            width: 100%;
          }
        }
      }
    }
  `]
})
export class DisponibilidadComponent implements OnInit {
  private dataService = inject(DataService);
  private notificacionService = inject(NotificacionService);

  // Usamos etiquetas de días como strings para simplificar
  diasSemana = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  bloquesHorarios = BLOQUES_HORARIOS;

  // Estado de disponibilidad
  disponibilidad = signal<Map<string, boolean>>(new Map());
  reservados = signal<Set<string>>(new Set());
  disponibilidadOriginal = signal<Map<string, boolean>>(new Map());

  // Configuración
  configuracion = {
    permitirGrupales: true,
    permitirVirtuales: true,
    duracionMaxima: 2,
    maxSesionesSemana: 10
  };

  ngOnInit(): void {
    this.cargarDisponibilidad();
  }

  cargarDisponibilidad(): void {
    // Cargar disponibilidad actual (datos de demo)
    const disponibilidadInicial = new Map<string, boolean>();
    const reservadosInicial = new Set<string>();

    // Simular algunos slots disponibles
    disponibilidadInicial.set('Lunes-1', true);
    disponibilidadInicial.set('Lunes-2', true);
    disponibilidadInicial.set('Martes-3', true);
    disponibilidadInicial.set('Martes-4', true);
    disponibilidadInicial.set('Miércoles-5', true);
    disponibilidadInicial.set('Jueves-2', true);
    disponibilidadInicial.set('Jueves-3', true);
    disponibilidadInicial.set('Viernes-1', true);

    // Simular slots reservados
    reservadosInicial.add('Lunes-3');
    reservadosInicial.add('Miércoles-2');

    this.disponibilidad.set(disponibilidadInicial);
    this.reservados.set(reservadosInicial);
    this.disponibilidadOriginal.set(new Map(disponibilidadInicial));
  }

  getSlotKey(dia: string, bloque: BloqueHorario): string {
    return `${dia}-${bloque.id}`;
  }

  isDisponible(dia: string, bloque: BloqueHorario): boolean {
    return this.disponibilidad().get(this.getSlotKey(dia, bloque)) === true;
  }

  isReservado(dia: string, bloque: BloqueHorario): boolean {
    return this.reservados().has(this.getSlotKey(dia, bloque));
  }

  toggleSlot(dia: string, bloque: BloqueHorario): void {
    const key = this.getSlotKey(dia, bloque);
    
    // No permitir modificar slots reservados
    if (this.reservados().has(key)) {
      this.notificacionService.advertencia('Este horario tiene una sesión programada y no puede modificarse');
      return;
    }

    const nuevoMapa = new Map(this.disponibilidad());
    const valorActual = nuevoMapa.get(key) === true;
    nuevoMapa.set(key, !valorActual);
    this.disponibilidad.set(nuevoMapa);
  }

  toggleDia(dia: string): void {
    const nuevoMapa = new Map(this.disponibilidad());
    const todosDisponibles = this.diaCompleto(dia);

    this.bloquesHorarios.forEach(bloque => {
      const key = this.getSlotKey(dia, bloque);
      if (!this.reservados().has(key)) {
        nuevoMapa.set(key, !todosDisponibles);
      }
    });

    this.disponibilidad.set(nuevoMapa);
  }

  toggleBloque(bloqueId: string): void {
    const bloque = this.bloquesHorarios.find(b => b.id === bloqueId);
    if (!bloque) return;

    const nuevoMapa = new Map(this.disponibilidad());
    const algunoDisponible = this.diasSemana.some(dia => 
      this.isDisponible(dia, bloque)
    );

    this.diasSemana.forEach(dia => {
      const key = this.getSlotKey(dia, bloque);
      if (!this.reservados().has(key)) {
        nuevoMapa.set(key, !algunoDisponible);
      }
    });

    this.disponibilidad.set(nuevoMapa);
  }

  diaCompleto(dia: string): boolean {
    return this.bloquesHorarios.every(bloque => {
      const key = this.getSlotKey(dia, bloque);
      return this.isDisponible(dia, bloque) || this.reservados().has(key);
    });
  }

  contarDisponiblesPorDia(dia: string): number {
    return this.bloquesHorarios.filter(bloque => 
      this.isDisponible(dia, bloque)
    ).length;
  }

  totalDisponibles(): number {
    let count = 0;
    this.disponibilidad().forEach((value) => {
      if (value) count++;
    });
    return count;
  }

  totalReservados(): number {
    return this.reservados().size;
  }

  horasSemanales(): number {
    return this.totalDisponibles(); // Cada bloque es aproximadamente 1 hora
  }

  diasConDisponibilidad(): number {
    return this.diasSemana.filter(dia => 
      this.contarDisponiblesPorDia(dia) > 0
    ).length;
  }

  getPorcentajeDia(dia: string): number {
    const disponibles = this.contarDisponiblesPorDia(dia);
    return (disponibles / this.bloquesHorarios.length) * 100;
  }

  getTooltip(dia: string, bloque: BloqueHorario): string {
    if (this.isReservado(dia, bloque)) {
      return 'Sesión programada - No modificable';
    }
    if (this.isDisponible(dia, bloque)) {
      return 'Disponible - Clic para quitar';
    }
    return 'No disponible - Clic para agregar';
  }

  hayCambios(): boolean {
    const original = this.disponibilidadOriginal();
    const actual = this.disponibilidad();
    
    if (original.size !== actual.size) return true;
    
    for (const [key, value] of original) {
      if (actual.get(key) !== value) return true;
    }
    
    return false;
  }

  limpiarTodo(): void {
    if (confirm('¿Estás seguro de que deseas limpiar toda tu disponibilidad?')) {
      const nuevoMapa = new Map<string, boolean>();
      this.disponibilidad.set(nuevoMapa);
      this.notificacionService.info('Disponibilidad limpiada');
    }
  }

  guardarDisponibilidad(): void {
    // Convertir a formato para guardar
    const disponibilidadArray: DisponibilidadDocente[] = [];
    
    const diaMap: { [key: string]: 'lunes' | 'martes' | 'miercoles' | 'jueves' | 'viernes' | 'sabado' } = {
      'Lunes': 'lunes',
      'Martes': 'martes',
      'Miércoles': 'miercoles',
      'Jueves': 'jueves',
      'Viernes': 'viernes',
      'Sábado': 'sabado'
    };
    
    this.diasSemana.forEach(dia => {
      this.bloquesHorarios.forEach(bloque => {
        if (this.isDisponible(dia, bloque)) {
          disponibilidadArray.push({
            id: `disp-${diaMap[dia]}-${bloque.id}`,
            docenteId: 'doc-001',
            diaSemana: diaMap[dia],
            horaInicio: bloque.horaInicio,
            horaFin: bloque.horaFin,
            ocupado: false
          });
        }
      });
    });

    // Simular guardado
    console.log('Guardando disponibilidad:', disponibilidadArray);
    this.disponibilidadOriginal.set(new Map(this.disponibilidad()));
    this.notificacionService.exito('Disponibilidad guardada correctamente');
  }
}
