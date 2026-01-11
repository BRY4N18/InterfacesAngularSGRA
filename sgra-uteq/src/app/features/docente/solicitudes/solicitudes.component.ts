import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatRadioModule } from '@angular/material/radio';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDividerModule } from '@angular/material/divider';
import { MatExpansionModule } from '@angular/material/expansion';

import { SolicitudService } from '../../../core/services/solicitud.service';
import { EspacioService } from '../../../core/services/espacio.service';
import { NotificacionService } from '../../../core/services/notificacion.service';
import { SolicitudRefuerzo } from '../../../core/models/solicitud.model';
import { EspacioFisico, BloqueHorario, BLOQUES_HORARIOS } from '../../../core/models/usuario.model';

@Component({
  selector: 'app-docente-solicitudes',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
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
    MatTabsModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatRadioModule,
    MatCheckboxModule,
    MatDividerModule,
    MatExpansionModule
  ],
  template: `
    <div class="solicitudes-container">
      <!-- Header -->
      <div class="page-header">
        <div class="header-content">
          <h1>
            <mat-icon>inbox</mat-icon>
            Gestión de Solicitudes
          </h1>
          <p class="subtitle">Revisa y responde las solicitudes de refuerzo académico</p>
        </div>
      </div>

      <!-- Tabs de estados -->
      <mat-tab-group [(selectedIndex)]="tabActivo" (selectedTabChange)="cambiarTab($event)">
        <mat-tab>
          <ng-template mat-tab-label>
            <mat-icon>pending_actions</mat-icon>
            <span>Pendientes</span>
            <span class="tab-badge" *ngIf="contadorPorEstado().pendiente > 0">
              {{ contadorPorEstado().pendiente }}
            </span>
          </ng-template>
          <ng-template matTabContent>
            <div class="tab-content">
              @if (solicitudesFiltradas().length === 0) {
                <div class="empty-state">
                  <mat-icon>check_circle_outline</mat-icon>
                  <h3>No hay solicitudes pendientes</h3>
                  <p>Todas las solicitudes han sido procesadas</p>
                </div>
              } @else {
                <div class="solicitudes-grid">
                  @for (solicitud of solicitudesFiltradas(); track solicitud.id) {
                    <mat-card class="solicitud-card" [class.nueva]="esNueva(solicitud)">
                      <mat-card-header>
                        <div class="card-header-content">
                          <div class="estudiante-info">
                            <mat-icon>person</mat-icon>
                            <div>
                              <span class="nombre">{{ solicitud.estudiante?.nombres || solicitud.estudianteNombre }} {{ solicitud.estudiante?.apellidos || '' }}</span>
                              <span class="correo">{{ solicitud.estudiante?.correo || '' }}</span>
                            </div>
                          </div>
                          <div class="meta-info">
                            <mat-chip [class]="'tipo-' + solicitud.tipo">
                              <mat-icon>{{ solicitud.tipo === 'individual' ? 'person' : 'group' }}</mat-icon>
                              {{ solicitud.tipo | titlecase }}
                            </mat-chip>
                            <span class="fecha">{{ solicitud.fechaCreacion | date:'dd/MM/yyyy HH:mm' }}</span>
                          </div>
                        </div>
                      </mat-card-header>
                      
                      <mat-card-content>
                        <div class="solicitud-details">
                          <div class="detail-row">
                            <mat-icon>book</mat-icon>
                            <div>
                              <label>Asignatura</label>
                              <span>{{ solicitud.asignatura?.nombre || solicitud.asignaturaNombre }}</span>
                            </div>
                          </div>
                          <div class="detail-row">
                            <mat-icon>topic</mat-icon>
                            <div>
                              <label>Tema</label>
                              <span>{{ solicitud.tema }}</span>
                            </div>
                          </div>
                          <div class="detail-row">
                            <mat-icon>description</mat-icon>
                            <div>
                              <label>Motivo</label>
                              <p class="motivo-text">{{ solicitud.motivo }}</p>
                            </div>
                          </div>
                          <div class="detail-row">
                            <mat-icon>{{ solicitud.modalidad === 'presencial' ? 'meeting_room' : 'videocam' }}</mat-icon>
                            <div>
                              <label>Modalidad</label>
                              <span>{{ solicitud.modalidad | titlecase }}</span>
                            </div>
                          </div>
                          @if (solicitud.tipo === 'grupal' && solicitud.participantes) {
                            <div class="detail-row participantes">
                              <mat-icon>groups</mat-icon>
                              <div>
                                <label>Participantes ({{ solicitud.participantes.length }})</label>
                                <div class="participantes-chips">
                                  @for (p of solicitud.participantes.slice(0, 3); track p.estudianteId) {
                                    <mat-chip>{{ p.estudianteNombre || p.nombreCompleto }}</mat-chip>
                                  }
                                  @if (solicitud.participantes.length > 3) {
                                    <mat-chip>+{{ solicitud.participantes.length - 3 }} más</mat-chip>
                                  }
                                </div>
                              </div>
                            </div>
                          }
                          @if (solicitud.horariosPreferidos && solicitud.horariosPreferidos.length > 0) {
                            <div class="detail-row">
                              <mat-icon>schedule</mat-icon>
                              <div>
                                <label>Horarios preferidos</label>
                                <div class="horarios-preferidos">
                                  @for (h of solicitud.horariosPreferidos.slice(0, 3); track h.id) {
                                    <span class="horario-chip">{{ h.descripcion }} {{ h.horaInicio }}</span>
                                  }
                                </div>
                              </div>
                            </div>
                          }
                        </div>
                      </mat-card-content>

                      <mat-card-actions align="end">
                        <button mat-button (click)="verDetalle(solicitud)">
                          <mat-icon>visibility</mat-icon>
                          Ver más
                        </button>
                        <button mat-raised-button color="warn" (click)="abrirRechazo(solicitud)">
                          <mat-icon>close</mat-icon>
                          Rechazar
                        </button>
                        <button mat-raised-button color="primary" (click)="abrirAceptacion(solicitud)">
                          <mat-icon>check</mat-icon>
                          Aceptar
                        </button>
                      </mat-card-actions>
                    </mat-card>
                  }
                </div>
              }
            </div>
          </ng-template>
        </mat-tab>

        <mat-tab>
          <ng-template mat-tab-label>
            <mat-icon>event_available</mat-icon>
            <span>Aceptadas</span>
          </ng-template>
          <ng-template matTabContent>
            <div class="tab-content">
              @if (solicitudesAceptadas().length === 0) {
                <div class="empty-state">
                  <mat-icon>inbox</mat-icon>
                  <h3>No hay solicitudes aceptadas</h3>
                </div>
              } @else {
                <div class="lista-simple">
                  @for (solicitud of solicitudesAceptadas(); track solicitud.id) {
                    <mat-expansion-panel>
                      <mat-expansion-panel-header>
                        <mat-panel-title>
                          {{ solicitud.estudiante?.nombres || solicitud.estudianteNombre }} {{ solicitud.estudiante?.apellidos || '' }}
                        </mat-panel-title>
                        <mat-panel-description>
                          {{ solicitud.asignatura?.nombre || solicitud.asignaturaNombre }} - {{ solicitud.tema }}
                          <span class="badge badge-aceptada">Aceptada</span>
                        </mat-panel-description>
                      </mat-expansion-panel-header>
                      <div class="panel-content">
                        <p><strong>Motivo:</strong> {{ solicitud.motivo }}</p>
                        <p><strong>Fecha de solicitud:</strong> {{ solicitud.fechaCreacion | date:'dd/MM/yyyy HH:mm' }}</p>
                        <div class="panel-actions">
                          <button mat-raised-button color="primary" (click)="programarSesion(solicitud)">
                            <mat-icon>event</mat-icon>
                            Programar Sesión
                          </button>
                        </div>
                      </div>
                    </mat-expansion-panel>
                  }
                </div>
              }
            </div>
          </ng-template>
        </mat-tab>

        <mat-tab>
          <ng-template mat-tab-label>
            <mat-icon>event</mat-icon>
            <span>Programadas</span>
          </ng-template>
          <ng-template matTabContent>
            <div class="tab-content">
              @if (solicitudesProgramadas().length === 0) {
                <div class="empty-state">
                  <mat-icon>event_busy</mat-icon>
                  <h3>No hay sesiones programadas</h3>
                </div>
              } @else {
                <div class="sesiones-programadas">
                  @for (solicitud of solicitudesProgramadas(); track solicitud.id) {
                    <mat-card class="sesion-card">
                      <div class="sesion-fecha">
                        <span class="dia">{{ solicitud.fechaProgramada | date:'dd' }}</span>
                        <span class="mes">{{ solicitud.fechaProgramada | date:'MMM' }}</span>
                        <span class="hora">{{ solicitud.horaProgramada }}</span>
                      </div>
                      <div class="sesion-info">
                        <h4>{{ solicitud.estudiante?.nombres || solicitud.estudianteNombre }} {{ solicitud.estudiante?.apellidos || '' }}</h4>
                        <p>{{ solicitud.asignatura?.nombre || solicitud.asignaturaNombre }} - {{ solicitud.tema }}</p>
                        <div class="sesion-meta">
                          <span>
                            <mat-icon>location_on</mat-icon>
                            {{ solicitud.espacioAsignado?.nombre || 'Virtual' }}
                          </span>
                          <span>
                            <mat-icon>{{ solicitud.modalidad === 'presencial' ? 'meeting_room' : 'videocam' }}</mat-icon>
                            {{ solicitud.modalidad | titlecase }}
                          </span>
                        </div>
                      </div>
                      <div class="sesion-actions">
                        <button mat-icon-button matTooltip="Registrar sesión" color="primary">
                          <mat-icon>edit_note</mat-icon>
                        </button>
                      </div>
                    </mat-card>
                  }
                </div>
              }
            </div>
          </ng-template>
        </mat-tab>

        <mat-tab>
          <ng-template mat-tab-label>
            <mat-icon>cancel</mat-icon>
            <span>Rechazadas</span>
          </ng-template>
          <ng-template matTabContent>
            <div class="tab-content">
              @if (solicitudesRechazadas().length === 0) {
                <div class="empty-state">
                  <mat-icon>check_circle</mat-icon>
                  <h3>No hay solicitudes rechazadas</h3>
                </div>
              } @else {
                <div class="lista-simple">
                  @for (solicitud of solicitudesRechazadas(); track solicitud.id) {
                    <mat-expansion-panel>
                      <mat-expansion-panel-header>
                        <mat-panel-title>
                          {{ solicitud.estudiante?.nombres || solicitud.estudianteNombre }} {{ solicitud.estudiante?.apellidos || '' }}
                        </mat-panel-title>
                        <mat-panel-description>
                          {{ solicitud.asignatura?.nombre || solicitud.asignaturaNombre }} - {{ solicitud.tema }}
                          <span class="badge badge-rechazada">Rechazada</span>
                        </mat-panel-description>
                      </mat-expansion-panel-header>
                      <div class="panel-content">
                        <p><strong>Motivo del rechazo:</strong> {{ solicitud.motivoRechazo }}</p>
                        <p><strong>Fecha de solicitud:</strong> {{ solicitud.fechaCreacion | date:'dd/MM/yyyy HH:mm' }}</p>
                      </div>
                    </mat-expansion-panel>
                  }
                </div>
              }
            </div>
          </ng-template>
        </mat-tab>
      </mat-tab-group>

      <!-- Modal de Aceptación -->
      @if (modalAceptacion()) {
        <div class="modal-overlay" (click)="cerrarModales()">
          <mat-card class="modal-aceptacion" (click)="$event.stopPropagation()">
            <mat-card-header>
              <mat-card-title>
                <mat-icon color="primary">check_circle</mat-icon>
                Aceptar Solicitud
              </mat-card-title>
              <button mat-icon-button (click)="cerrarModales()">
                <mat-icon>close</mat-icon>
              </button>
            </mat-card-header>
            <mat-card-content>
              <div class="solicitud-resumen">
                <p><strong>Estudiante:</strong> {{ solicitudActual()?.estudiante?.nombres }} {{ solicitudActual()?.estudiante?.apellidos }}</p>
                <p><strong>Asignatura:</strong> {{ solicitudActual()?.asignatura?.nombre }}</p>
                <p><strong>Tema:</strong> {{ solicitudActual()?.tema }}</p>
              </div>

              <mat-divider></mat-divider>

              <form [formGroup]="aceptacionForm" class="aceptacion-form">
                <h4>Programar Sesión</h4>
                
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Fecha de la sesión</mat-label>
                  <input matInput [matDatepicker]="picker" formControlName="fecha" 
                         [min]="fechaMinima">
                  <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
                  <mat-datepicker #picker></mat-datepicker>
                </mat-form-field>

                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Hora de la sesión</mat-label>
                  <mat-select formControlName="hora">
                    @for (bloque of bloquesHorarios; track bloque.id) {
                      <mat-option [value]="bloque.horaInicio">
                        {{ bloque.horaInicio }} - {{ bloque.horaFin }}
                      </mat-option>
                    }
                  </mat-select>
                </mat-form-field>

                @if (solicitudActual()?.modalidad === 'presencial') {
                  <mat-form-field appearance="outline" class="full-width">
                    <mat-label>Espacio físico</mat-label>
                    <mat-select formControlName="espacio">
                      @for (espacio of espaciosDisponibles(); track espacio.id) {
                        <mat-option [value]="espacio.id">
                          {{ espacio.nombre }} - {{ espacio.edificio || espacio.ubicacion }} (Cap: {{ espacio.capacidad }})
                        </mat-option>
                      }
                    </mat-select>
                  </mat-form-field>
                }

                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Observaciones (opcional)</mat-label>
                  <textarea matInput formControlName="observaciones" rows="3"
                            placeholder="Instrucciones adicionales para el estudiante..."></textarea>
                </mat-form-field>
              </form>
            </mat-card-content>
            <mat-card-actions align="end">
              <button mat-button (click)="cerrarModales()">Cancelar</button>
              <button mat-raised-button color="primary" 
                      [disabled]="!aceptacionForm.valid"
                      (click)="confirmarAceptacion()">
                <mat-icon>check</mat-icon>
                Confirmar y Programar
              </button>
            </mat-card-actions>
          </mat-card>
        </div>
      }

      <!-- Modal de Rechazo -->
      @if (modalRechazo()) {
        <div class="modal-overlay" (click)="cerrarModales()">
          <mat-card class="modal-rechazo" (click)="$event.stopPropagation()">
            <mat-card-header>
              <mat-card-title>
                <mat-icon color="warn">cancel</mat-icon>
                Rechazar Solicitud
              </mat-card-title>
              <button mat-icon-button (click)="cerrarModales()">
                <mat-icon>close</mat-icon>
              </button>
            </mat-card-header>
            <mat-card-content>
              <div class="solicitud-resumen">
                <p><strong>Estudiante:</strong> {{ solicitudActual()?.estudiante?.nombres }} {{ solicitudActual()?.estudiante?.apellidos }}</p>
                <p><strong>Asignatura:</strong> {{ solicitudActual()?.asignatura?.nombre }}</p>
                <p><strong>Tema:</strong> {{ solicitudActual()?.tema }}</p>
              </div>

              <mat-divider></mat-divider>

              <form [formGroup]="rechazoForm" class="rechazo-form">
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Motivo del rechazo</mat-label>
                  <mat-select formControlName="motivoPreset">
                    <mat-option value="">Seleccionar motivo predefinido...</mat-option>
                    <mat-option value="sin_disponibilidad">Sin disponibilidad horaria</mat-option>
                    <mat-option value="tema_no_aplica">El tema no corresponde a la asignatura</mat-option>
                    <mat-option value="informacion_insuficiente">Información insuficiente</mat-option>
                    <mat-option value="otro">Otro motivo</mat-option>
                  </mat-select>
                </mat-form-field>

                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Descripción del motivo</mat-label>
                  <textarea matInput formControlName="motivo" rows="4" required
                            placeholder="Explica brevemente el motivo del rechazo..."></textarea>
                  <mat-hint>Este mensaje será visible para el estudiante</mat-hint>
                </mat-form-field>

                <mat-checkbox formControlName="sugerirAlternativa">
                  Sugerir contactar a otro docente
                </mat-checkbox>
              </form>
            </mat-card-content>
            <mat-card-actions align="end">
              <button mat-button (click)="cerrarModales()">Cancelar</button>
              <button mat-raised-button color="warn" 
                      [disabled]="!rechazoForm.valid"
                      (click)="confirmarRechazo()">
                <mat-icon>close</mat-icon>
                Confirmar Rechazo
              </button>
            </mat-card-actions>
          </mat-card>
        </div>
      }
    </div>
  `,
  styles: [`
    .solicitudes-container {
      padding: 24px;
      max-width: 1400px;
      margin: 0 auto;
    }

    .page-header {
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

    ::ng-deep .mat-mdc-tab-labels {
      background: white;
      border-radius: 8px 8px 0 0;
    }

    ::ng-deep .mat-mdc-tab {
      min-width: 120px;
      
      .mat-mdc-tab-label-content {
        gap: 8px;
      }
    }

    .tab-badge {
      background: #f44336;
      color: white;
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 12px;
      margin-left: 8px;
    }

    .tab-content {
      padding: 24px 0;
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 64px;
      text-align: center;
      background: white;
      border-radius: 12px;

      mat-icon {
        font-size: 64px;
        width: 64px;
        height: 64px;
        color: #4caf50;
        margin-bottom: 16px;
      }

      h3 {
        margin: 0 0 8px 0;
        color: #333;
      }

      p {
        margin: 0;
        color: #666;
      }
    }

    .solicitudes-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(450px, 1fr));
      gap: 24px;

      @media (max-width: 500px) {
        grid-template-columns: 1fr;
      }
    }

    .solicitud-card {
      border-radius: 16px;
      transition: all 0.3s;

      &:hover {
        box-shadow: 0 8px 24px rgba(0,0,0,0.12);
      }

      &.nueva {
        border-left: 4px solid #ff9800;
      }

      .card-header-content {
        width: 100%;
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        flex-wrap: wrap;
        gap: 12px;
      }

      .estudiante-info {
        display: flex;
        gap: 12px;

        mat-icon {
          background: #e8eaf6;
          border-radius: 50%;
          padding: 8px;
          color: #3f51b5;
        }

        .nombre {
          display: block;
          font-weight: 500;
        }

        .correo {
          display: block;
          font-size: 12px;
          color: #666;
        }
      }

      .meta-info {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 8px;

        .fecha {
          font-size: 12px;
          color: #999;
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

      .solicitud-details {
        padding: 16px 0;

        .detail-row {
          display: flex;
          gap: 12px;
          margin-bottom: 16px;

          mat-icon {
            color: #666;
            flex-shrink: 0;
          }

          label {
            display: block;
            font-size: 12px;
            color: #999;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }

          span {
            color: #333;
          }

          .motivo-text {
            margin: 4px 0 0 0;
            color: #666;
            line-height: 1.5;
          }

          &.participantes {
            .participantes-chips {
              display: flex;
              flex-wrap: wrap;
              gap: 8px;
              margin-top: 8px;
            }
          }

          .horarios-preferidos {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            margin-top: 8px;

            .horario-chip {
              background: #e8eaf6;
              padding: 4px 12px;
              border-radius: 16px;
              font-size: 12px;
              color: #3f51b5;
            }
          }
        }
      }

      mat-card-actions {
        padding: 16px;
        gap: 8px;
      }
    }

    .lista-simple {
      mat-expansion-panel {
        margin-bottom: 8px;
        border-radius: 8px !important;

        .panel-content {
          padding: 16px 0;

          p {
            margin: 0 0 8px 0;
          }

          .panel-actions {
            margin-top: 16px;
          }
        }
      }
    }

    .sesiones-programadas {
      display: flex;
      flex-direction: column;
      gap: 16px;

      .sesion-card {
        display: flex;
        align-items: center;
        gap: 20px;
        padding: 20px;
        border-radius: 12px;

        .sesion-fecha {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 12px 16px;
          background: linear-gradient(135deg, #3f51b5, #5c6bc0);
          border-radius: 12px;
          color: white;
          min-width: 70px;

          .dia {
            font-size: 28px;
            font-weight: 700;
            line-height: 1;
          }

          .mes {
            font-size: 12px;
            text-transform: uppercase;
          }

          .hora {
            font-size: 14px;
            margin-top: 4px;
            padding-top: 4px;
            border-top: 1px solid rgba(255,255,255,0.3);
          }
        }

        .sesion-info {
          flex: 1;

          h4 {
            margin: 0 0 4px 0;
          }

          p {
            margin: 0 0 8px 0;
            color: #666;
          }

          .sesion-meta {
            display: flex;
            gap: 16px;

            span {
              display: flex;
              align-items: center;
              gap: 4px;
              font-size: 13px;
              color: #999;

              mat-icon {
                font-size: 16px;
                width: 16px;
                height: 16px;
              }
            }
          }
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

    .modal-aceptacion, .modal-rechazo {
      width: 100%;
      max-width: 550px;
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

      .solicitud-resumen {
        background: #f5f5f5;
        padding: 16px;
        border-radius: 8px;
        margin-bottom: 16px;

        p {
          margin: 0 0 8px 0;

          &:last-child {
            margin-bottom: 0;
          }
        }
      }

      mat-divider {
        margin: 16px 0;
      }

      .aceptacion-form, .rechazo-form {
        padding-top: 16px;

        h4 {
          margin: 0 0 16px 0;
          color: #1a237e;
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

    .badge-aceptada {
      background: #e8f5e9;
      color: #2e7d32;
    }

    .badge-rechazada {
      background: #ffebee;
      color: #c62828;
    }
  `]
})
export class DocenteSolicitudesComponent implements OnInit {
  private solicitudService = inject(SolicitudService);
  private espacioService = inject(EspacioService);
  private notificacionService = inject(NotificacionService);
  private fb = inject(FormBuilder);

  // Estado
  tabActivo = 0;
  solicitudActual = signal<SolicitudRefuerzo | null>(null);
  modalAceptacion = signal(false);
  modalRechazo = signal(false);
  espaciosDisponibles = this.espacioService.espacios;
  bloquesHorarios = BLOQUES_HORARIOS;
  fechaMinima = new Date();

  // Formularios
  aceptacionForm: FormGroup;
  rechazoForm: FormGroup;

  // Datos
  solicitudes = signal<SolicitudRefuerzo[]>([]);

  // Computed
  solicitudesFiltradas = computed(() => {
    return this.solicitudes().filter(s => s.estado === 'pendiente');
  });

  solicitudesAceptadas = computed(() => {
    return this.solicitudes().filter(s => s.estado === 'aceptada');
  });

  solicitudesProgramadas = computed(() => {
    return this.solicitudes().filter(s => s.estado === 'programada');
  });

  solicitudesRechazadas = computed(() => {
    return this.solicitudes().filter(s => s.estado === 'rechazada');
  });

  contadorPorEstado = computed(() => {
    const todas = this.solicitudes();
    return {
      pendiente: todas.filter(s => s.estado === 'pendiente').length,
      aceptada: todas.filter(s => s.estado === 'aceptada').length,
      programada: todas.filter(s => s.estado === 'programada').length,
      rechazada: todas.filter(s => s.estado === 'rechazada').length
    };
  });

  constructor() {
    this.aceptacionForm = this.fb.group({
      fecha: ['', Validators.required],
      hora: ['', Validators.required],
      espacio: [''],
      observaciones: ['']
    });

    this.rechazoForm = this.fb.group({
      motivoPreset: [''],
      motivo: ['', [Validators.required, Validators.minLength(10)]],
      sugerirAlternativa: [false]
    });
  }

  ngOnInit(): void {
    this.cargarSolicitudes();
  }

  cargarSolicitudes(): void {
    this.solicitudes.set(this.solicitudService.solicitudes());
  }

  esNueva(solicitud: SolicitudRefuerzo): boolean {
    const ahora = new Date();
    const fechaSolicitud = new Date(solicitud.fechaCreacion);
    const horasTranscurridas = (ahora.getTime() - fechaSolicitud.getTime()) / (1000 * 60 * 60);
    return horasTranscurridas < 24;
  }

  cambiarTab(event: any): void {
    this.tabActivo = event.index;
  }

  verDetalle(solicitud: SolicitudRefuerzo): void {
    // Implementar modal de detalle completo
    console.log('Ver detalle:', solicitud);
  }

  abrirAceptacion(solicitud: SolicitudRefuerzo): void {
    this.solicitudActual.set(solicitud);
    this.aceptacionForm.reset();
    this.modalAceptacion.set(true);
  }

  abrirRechazo(solicitud: SolicitudRefuerzo): void {
    this.solicitudActual.set(solicitud);
    this.rechazoForm.reset();
    this.modalRechazo.set(true);
  }

  cerrarModales(): void {
    this.modalAceptacion.set(false);
    this.modalRechazo.set(false);
    this.solicitudActual.set(null);
  }

  confirmarAceptacion(): void {
    if (this.aceptacionForm.valid && this.solicitudActual()) {
      const valores = this.aceptacionForm.value;
      const solicitud = this.solicitudActual()!;

      // Actualizar solicitud
      this.solicitudService.cambiarEstadoSolicitud(solicitud.id, 'programada');
      
      // En una implementación real, se guardarían los datos de programación
      this.notificacionService.exito('Solicitud aceptada y sesión programada correctamente');
      this.cerrarModales();
      this.cargarSolicitudes();
    }
  }

  confirmarRechazo(): void {
    if (this.rechazoForm.valid && this.solicitudActual()) {
      const solicitud = this.solicitudActual()!;
      const motivo = this.rechazoForm.value.motivo;

      this.solicitudService.rechazarSolicitud(solicitud.id, motivo);
      this.notificacionService.exito('Solicitud rechazada. Se notificará al estudiante.');
      this.cerrarModales();
      this.cargarSolicitudes();
    }
  }

  programarSesion(solicitud: SolicitudRefuerzo): void {
    this.abrirAceptacion(solicitud);
  }
}
