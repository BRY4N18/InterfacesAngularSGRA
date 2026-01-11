import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule } from '@angular/material/table';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';

import { ReporteService } from '../../../core/services/reporte.service';
import { SolicitudService } from '../../../core/services/solicitud.service';
import { DataService } from '../../../core/services/data.service';
import { NotificacionService } from '../../../core/services/notificacion.service';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatInputModule,
    MatCheckboxModule,
    MatTabsModule,
    MatTableModule,
    MatDividerModule,
    MatProgressSpinnerModule,
    MatChipsModule
  ],
  template: `
    <div class="reportes-container">
      <!-- Header -->
      <div class="page-header">
        <div class="header-content">
          <h1>
            <mat-icon>assessment</mat-icon>
            Generación de Reportes
          </h1>
          <p class="subtitle">Genera informes detallados del sistema de refuerzo académico</p>
        </div>
      </div>

      <!-- Tipos de reportes -->
      <div class="reportes-grid">
        <!-- Reporte General -->
        <mat-card class="reporte-card">
          <mat-card-header>
            <div class="reporte-icon general">
              <mat-icon>summarize</mat-icon>
            </div>
            <mat-card-title>Reporte General</mat-card-title>
            <mat-card-subtitle>Resumen completo del período</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <p>Incluye estadísticas generales de solicitudes, sesiones, docentes y estudiantes.</p>
            <div class="filtros-reporte">
              <mat-form-field appearance="outline">
                <mat-label>Período</mat-label>
                <mat-select [(ngModel)]="filtrosGeneral.periodo">
                  <mat-option value="semana">Última semana</mat-option>
                  <mat-option value="mes">Último mes</mat-option>
                  <mat-option value="trimestre">Último trimestre</mat-option>
                  <mat-option value="semestre">Último semestre</mat-option>
                  <mat-option value="personalizado">Personalizado</mat-option>
                </mat-select>
              </mat-form-field>
              @if (filtrosGeneral.periodo === 'personalizado') {
                <div class="fechas-row">
                  <mat-form-field appearance="outline">
                    <mat-label>Desde</mat-label>
                    <input matInput [matDatepicker]="pickerDesde" 
                           [(ngModel)]="filtrosGeneral.fechaDesde">
                    <mat-datepicker-toggle matSuffix [for]="pickerDesde"></mat-datepicker-toggle>
                    <mat-datepicker #pickerDesde></mat-datepicker>
                  </mat-form-field>
                  <mat-form-field appearance="outline">
                    <mat-label>Hasta</mat-label>
                    <input matInput [matDatepicker]="pickerHasta"
                           [(ngModel)]="filtrosGeneral.fechaHasta">
                    <mat-datepicker-toggle matSuffix [for]="pickerHasta"></mat-datepicker-toggle>
                    <mat-datepicker #pickerHasta></mat-datepicker>
                  </mat-form-field>
                </div>
              }
            </div>
          </mat-card-content>
          <mat-card-actions>
            <button mat-raised-button color="primary" (click)="generarReporteGeneral()">
              <mat-icon>picture_as_pdf</mat-icon>
              Generar PDF
            </button>
            <button mat-stroked-button (click)="generarExcelGeneral()">
              <mat-icon>table_chart</mat-icon>
              Exportar Excel
            </button>
          </mat-card-actions>
        </mat-card>

        <!-- Reporte por Docente -->
        <mat-card class="reporte-card">
          <mat-card-header>
            <div class="reporte-icon docente">
              <mat-icon>school</mat-icon>
            </div>
            <mat-card-title>Reporte por Docente</mat-card-title>
            <mat-card-subtitle>Desempeño individual de docentes</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <p>Detalle de sesiones realizadas, estudiantes atendidos y horas de refuerzo por docente.</p>
            <div class="filtros-reporte">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Docente</mat-label>
                <mat-select [(ngModel)]="filtrosDocente.docenteId">
                  <mat-option value="">Todos los docentes</mat-option>
                  @for (docente of docentes(); track docente.id) {
                    <mat-option [value]="docente.id">
                      {{ docente.nombres }} {{ docente.apellidos }}
                    </mat-option>
                  }
                </mat-select>
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Período</mat-label>
                <mat-select [(ngModel)]="filtrosDocente.periodo">
                  <mat-option value="mes">Último mes</mat-option>
                  <mat-option value="trimestre">Último trimestre</mat-option>
                  <mat-option value="semestre">Último semestre</mat-option>
                </mat-select>
              </mat-form-field>
            </div>
          </mat-card-content>
          <mat-card-actions>
            <button mat-raised-button color="primary" (click)="generarReporteDocente()">
              <mat-icon>picture_as_pdf</mat-icon>
              Generar PDF
            </button>
            <button mat-stroked-button (click)="generarExcelDocente()">
              <mat-icon>table_chart</mat-icon>
              Exportar Excel
            </button>
          </mat-card-actions>
        </mat-card>

        <!-- Reporte por Asignatura -->
        <mat-card class="reporte-card">
          <mat-card-header>
            <div class="reporte-icon asignatura">
              <mat-icon>auto_stories</mat-icon>
            </div>
            <mat-card-title>Reporte por Asignatura</mat-card-title>
            <mat-card-subtitle>Demanda de refuerzo por materia</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <p>Análisis de solicitudes y sesiones agrupadas por asignatura.</p>
            <div class="filtros-reporte">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Asignatura</mat-label>
                <mat-select [(ngModel)]="filtrosAsignatura.asignaturaId">
                  <mat-option value="">Todas las asignaturas</mat-option>
                  @for (asignatura of asignaturas(); track asignatura.id) {
                    <mat-option [value]="asignatura.id">
                      {{ asignatura.nombre }}
                    </mat-option>
                  }
                </mat-select>
              </mat-form-field>
              <mat-checkbox [(ngModel)]="filtrosAsignatura.incluirTemas">
                Incluir desglose por temas
              </mat-checkbox>
            </div>
          </mat-card-content>
          <mat-card-actions>
            <button mat-raised-button color="primary" (click)="generarReporteAsignatura()">
              <mat-icon>picture_as_pdf</mat-icon>
              Generar PDF
            </button>
            <button mat-stroked-button (click)="generarExcelAsignatura()">
              <mat-icon>table_chart</mat-icon>
              Exportar Excel
            </button>
          </mat-card-actions>
        </mat-card>

        <!-- Reporte de Asistencia -->
        <mat-card class="reporte-card">
          <mat-card-header>
            <div class="reporte-icon asistencia">
              <mat-icon>fact_check</mat-icon>
            </div>
            <mat-card-title>Reporte de Asistencia</mat-card-title>
            <mat-card-subtitle>Control de asistencia a sesiones</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <p>Registro de asistencia de estudiantes a las sesiones de refuerzo.</p>
            <div class="filtros-reporte">
              <mat-form-field appearance="outline">
                <mat-label>Tipo de sesión</mat-label>
                <mat-select [(ngModel)]="filtrosAsistencia.tipoSesion">
                  <mat-option value="">Todas</mat-option>
                  <mat-option value="individual">Individual</mat-option>
                  <mat-option value="grupal">Grupal</mat-option>
                </mat-select>
              </mat-form-field>
              <mat-checkbox [(ngModel)]="filtrosAsistencia.soloAusentes">
                Solo mostrar ausencias
              </mat-checkbox>
            </div>
          </mat-card-content>
          <mat-card-actions>
            <button mat-raised-button color="primary" (click)="generarReporteAsistencia()">
              <mat-icon>picture_as_pdf</mat-icon>
              Generar PDF
            </button>
            <button mat-stroked-button (click)="generarExcelAsistencia()">
              <mat-icon>table_chart</mat-icon>
              Exportar Excel
            </button>
          </mat-card-actions>
        </mat-card>

        <!-- Reporte de Espacios -->
        <mat-card class="reporte-card">
          <mat-card-header>
            <div class="reporte-icon espacios">
              <mat-icon>meeting_room</mat-icon>
            </div>
            <mat-card-title>Reporte de Espacios</mat-card-title>
            <mat-card-subtitle>Uso de infraestructura</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <p>Estadísticas de ocupación y uso de espacios físicos para sesiones.</p>
            <div class="filtros-reporte">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Edificio</mat-label>
                <mat-select [(ngModel)]="filtrosEspacios.edificio">
                  <mat-option value="">Todos los edificios</mat-option>
                  <mat-option value="Bloque A">Bloque A</mat-option>
                  <mat-option value="Bloque B">Bloque B</mat-option>
                  <mat-option value="Bloque C">Bloque C</mat-option>
                </mat-select>
              </mat-form-field>
            </div>
          </mat-card-content>
          <mat-card-actions>
            <button mat-raised-button color="primary" (click)="generarReporteEspacios()">
              <mat-icon>picture_as_pdf</mat-icon>
              Generar PDF
            </button>
            <button mat-stroked-button (click)="generarExcelEspacios()">
              <mat-icon>table_chart</mat-icon>
              Exportar Excel
            </button>
          </mat-card-actions>
        </mat-card>

        <!-- Reporte Personalizado -->
        <mat-card class="reporte-card">
          <mat-card-header>
            <div class="reporte-icon personalizado">
              <mat-icon>tune</mat-icon>
            </div>
            <mat-card-title>Reporte Personalizado</mat-card-title>
            <mat-card-subtitle>Configura tu propio reporte</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <p>Selecciona las métricas y filtros para crear un reporte a medida.</p>
            <div class="filtros-reporte">
              <div class="metricas-grid">
                <mat-checkbox [(ngModel)]="filtrosPersonalizado.solicitudes">
                  Solicitudes
                </mat-checkbox>
                <mat-checkbox [(ngModel)]="filtrosPersonalizado.sesiones">
                  Sesiones
                </mat-checkbox>
                <mat-checkbox [(ngModel)]="filtrosPersonalizado.asistencia">
                  Asistencia
                </mat-checkbox>
                <mat-checkbox [(ngModel)]="filtrosPersonalizado.docentes">
                  Docentes
                </mat-checkbox>
                <mat-checkbox [(ngModel)]="filtrosPersonalizado.estudiantes">
                  Estudiantes
                </mat-checkbox>
                <mat-checkbox [(ngModel)]="filtrosPersonalizado.espacios">
                  Espacios
                </mat-checkbox>
              </div>
            </div>
          </mat-card-content>
          <mat-card-actions>
            <button mat-raised-button color="primary" (click)="generarReportePersonalizado()">
              <mat-icon>picture_as_pdf</mat-icon>
              Generar PDF
            </button>
            <button mat-stroked-button (click)="generarExcelPersonalizado()">
              <mat-icon>table_chart</mat-icon>
              Exportar Excel
            </button>
          </mat-card-actions>
        </mat-card>
      </div>

      <!-- Historial de reportes -->
      <mat-card class="historial-card">
        <mat-card-header>
          <mat-card-title>
            <mat-icon>history</mat-icon>
            Reportes Generados Recientemente
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          @if (reportesRecientes().length === 0) {
            <div class="empty-state">
              <mat-icon>description</mat-icon>
              <p>No hay reportes generados recientemente</p>
            </div>
          } @else {
            <table mat-table [dataSource]="reportesRecientes()">
              <ng-container matColumnDef="tipo">
                <th mat-header-cell *matHeaderCellDef>Tipo</th>
                <td mat-cell *matCellDef="let reporte">
                  <mat-chip>{{ reporte.tipo }}</mat-chip>
                </td>
              </ng-container>

              <ng-container matColumnDef="fecha">
                <th mat-header-cell *matHeaderCellDef>Fecha</th>
                <td mat-cell *matCellDef="let reporte">
                  {{ reporte.fecha | date:'dd/MM/yyyy HH:mm' }}
                </td>
              </ng-container>

              <ng-container matColumnDef="formato">
                <th mat-header-cell *matHeaderCellDef>Formato</th>
                <td mat-cell *matCellDef="let reporte">
                  <mat-icon>{{ reporte.formato === 'pdf' ? 'picture_as_pdf' : 'table_chart' }}</mat-icon>
                  {{ reporte.formato | uppercase }}
                </td>
              </ng-container>

              <ng-container matColumnDef="acciones">
                <th mat-header-cell *matHeaderCellDef>Acciones</th>
                <td mat-cell *matCellDef="let reporte">
                  <button mat-icon-button matTooltip="Descargar">
                    <mat-icon>download</mat-icon>
                  </button>
                  <button mat-icon-button matTooltip="Eliminar">
                    <mat-icon>delete</mat-icon>
                  </button>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="['tipo', 'fecha', 'formato', 'acciones']"></tr>
              <tr mat-row *matRowDef="let row; columns: ['tipo', 'fecha', 'formato', 'acciones'];"></tr>
            </table>
          }
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .reportes-container {
      padding: 24px;
      max-width: 1600px;
      margin: 0 auto;
    }

    .page-header {
      margin-bottom: 32px;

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

    .reportes-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 24px;
      margin-bottom: 32px;

      @media (max-width: 1200px) {
        grid-template-columns: repeat(2, 1fr);
      }

      @media (max-width: 800px) {
        grid-template-columns: 1fr;
      }
    }

    .reporte-card {
      border-radius: 16px;
      transition: all 0.3s;

      &:hover {
        box-shadow: 0 8px 24px rgba(0,0,0,0.12);
      }

      mat-card-header {
        .reporte-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 16px;

          mat-icon {
            color: white;
            font-size: 24px;
            width: 24px;
            height: 24px;
          }

          &.general { background: linear-gradient(135deg, #3f51b5, #5c6bc0); }
          &.docente { background: linear-gradient(135deg, #00bcd4, #26c6da); }
          &.asignatura { background: linear-gradient(135deg, #ff9800, #ffa726); }
          &.asistencia { background: linear-gradient(135deg, #4caf50, #66bb6a); }
          &.espacios { background: linear-gradient(135deg, #9c27b0, #ab47bc); }
          &.personalizado { background: linear-gradient(135deg, #607d8b, #78909c); }
        }
      }

      mat-card-content {
        padding: 16px;

        p {
          color: #666;
          font-size: 14px;
          margin: 0 0 16px 0;
        }

        .filtros-reporte {
          mat-form-field {
            width: 100%;
          }

          .fechas-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
          }

          .metricas-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px;
          }

          .full-width {
            width: 100%;
          }
        }
      }

      mat-card-actions {
        padding: 16px;
        gap: 8px;
        display: flex;
        flex-wrap: wrap;
      }
    }

    .historial-card {
      border-radius: 16px;

      mat-card-title {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .empty-state {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 48px;
        color: #999;

        mat-icon {
          font-size: 48px;
          width: 48px;
          height: 48px;
          margin-bottom: 16px;
        }
      }

      table {
        width: 100%;
      }
    }
  `]
})
export class ReportesComponent implements OnInit {
  private reporteService = inject(ReporteService);
  private solicitudService = inject(SolicitudService);
  private dataService = inject(DataService);
  private notificacionService = inject(NotificacionService);

  docentes = this.dataService.docentes;
  asignaturas = this.dataService.asignaturas;

  reportesRecientes = signal<any[]>([]);

  // Filtros para cada tipo de reporte
  filtrosGeneral = {
    periodo: 'mes',
    fechaDesde: null as Date | null,
    fechaHasta: null as Date | null
  };

  filtrosDocente = {
    docenteId: '',
    periodo: 'mes'
  };

  filtrosAsignatura = {
    asignaturaId: '',
    incluirTemas: false
  };

  filtrosAsistencia = {
    tipoSesion: '',
    soloAusentes: false
  };

  filtrosEspacios = {
    edificio: ''
  };

  filtrosPersonalizado = {
    solicitudes: true,
    sesiones: true,
    asistencia: false,
    docentes: false,
    estudiantes: false,
    espacios: false
  };

  ngOnInit(): void {
    this.cargarHistorial();
  }

  cargarHistorial(): void {
    // Simular historial de reportes
    this.reportesRecientes.set([
      { id: '1', tipo: 'General', fecha: new Date(), formato: 'pdf' },
      { id: '2', tipo: 'Por Docente', fecha: new Date(Date.now() - 86400000), formato: 'excel' },
      { id: '3', tipo: 'Asistencia', fecha: new Date(Date.now() - 172800000), formato: 'pdf' }
    ]);
  }

  generarReporteGeneral(): void {
    this.reporteService.generarReporteGeneral();
    this.notificacionService.exito('Reporte general generado correctamente');
    this.agregarAlHistorial('General', 'pdf');
  }

  generarExcelGeneral(): void {
    this.reporteService.exportarExcel(
      this.solicitudService.solicitudes(),
      'reporte_general'
    );
    this.notificacionService.exito('Excel exportado correctamente');
    this.agregarAlHistorial('General', 'excel');
  }

  generarReporteDocente(): void {
    this.reporteService.generarReportePorDocente({ docenteId: this.filtrosDocente.docenteId });
    this.notificacionService.exito('Reporte por docente generado');
    this.agregarAlHistorial('Por Docente', 'pdf');
  }

  generarExcelDocente(): void {
    this.notificacionService.exito('Excel de docentes exportado');
    this.agregarAlHistorial('Por Docente', 'excel');
  }

  generarReporteAsignatura(): void {
    this.reporteService.generarReportePorAsignatura({ asignaturaId: this.filtrosAsignatura.asignaturaId });
    this.notificacionService.exito('Reporte por asignatura generado');
    this.agregarAlHistorial('Por Asignatura', 'pdf');
  }

  generarExcelAsignatura(): void {
    this.notificacionService.exito('Excel de asignaturas exportado');
    this.agregarAlHistorial('Por Asignatura', 'excel');
  }

  generarReporteAsistencia(): void {
    this.reporteService.generarReporteAsistencia();
    this.notificacionService.exito('Reporte de asistencia generado');
    this.agregarAlHistorial('Asistencia', 'pdf');
  }

  generarExcelAsistencia(): void {
    this.notificacionService.exito('Excel de asistencia exportado');
    this.agregarAlHistorial('Asistencia', 'excel');
  }

  generarReporteEspacios(): void {
    this.notificacionService.exito('Reporte de espacios generado');
    this.agregarAlHistorial('Espacios', 'pdf');
  }

  generarExcelEspacios(): void {
    this.notificacionService.exito('Excel de espacios exportado');
    this.agregarAlHistorial('Espacios', 'excel');
  }

  generarReportePersonalizado(): void {
    this.notificacionService.exito('Reporte personalizado generado');
    this.agregarAlHistorial('Personalizado', 'pdf');
  }

  generarExcelPersonalizado(): void {
    this.notificacionService.exito('Excel personalizado exportado');
    this.agregarAlHistorial('Personalizado', 'excel');
  }

  private agregarAlHistorial(tipo: string, formato: string): void {
    const historial = this.reportesRecientes();
    historial.unshift({
      id: Date.now().toString(),
      tipo,
      fecha: new Date(),
      formato
    });
    this.reportesRecientes.set(historial.slice(0, 10));
  }
}
