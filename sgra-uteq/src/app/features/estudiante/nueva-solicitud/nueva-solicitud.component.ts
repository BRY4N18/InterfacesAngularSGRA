import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatRadioModule } from '@angular/material/radio';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatChipsModule } from '@angular/material/chips';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatStepperModule } from '@angular/material/stepper';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { LayoutComponent, MenuItem } from '../../../shared/components/layout/layout.component';
import { AuthService } from '../../../core/services/auth.service';
import { DataService } from '../../../core/services/data.service';
import { SolicitudService } from '../../../core/services/solicitud.service';
import { NotificacionService } from '../../../core/services/notificacion.service';
import { Asignatura, Docente, DisponibilidadDocente, BLOQUES_HORARIOS, Estudiante, DiaSemana } from '../../../core/models';

@Component({
  selector: 'app-nueva-solicitud',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatRadioModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatChipsModule,
    MatCheckboxModule,
    MatStepperModule,
    MatProgressSpinnerModule,
    LayoutComponent
  ],
  template: `
    <app-layout [title]="'Nueva Solicitud de Refuerzo'" [menuItems]="menuItems" baseRoute="/estudiante">
      <div class="page-container">
        <mat-card class="form-card fade-in">
          <mat-card-header>
            <mat-icon mat-card-avatar>edit_note</mat-icon>
            <mat-card-title>Solicitud de Refuerzo Académico</mat-card-title>
            <mat-card-subtitle>Complete el formulario para solicitar una sesión de refuerzo</mat-card-subtitle>
          </mat-card-header>

          <mat-card-content>
            <mat-stepper #stepper linear>
              <!-- Paso 1: Asignatura y Docente -->
              <mat-step [stepControl]="asignaturaForm">
                <ng-template matStepLabel>Asignatura y Docente</ng-template>
                <form [formGroup]="asignaturaForm" class="step-content">
                  <mat-form-field appearance="outline" class="full-width">
                    <mat-label><span class="required-field">Asignatura</span></mat-label>
                    <mat-select formControlName="asignaturaId" (selectionChange)="onAsignaturaChange($event.value)">
                      @for (asig of asignaturas; track asig.id) {
                        <mat-option [value]="asig.id">{{ asig.nombre }}</mat-option>
                      }
                    </mat-select>
                    @if (asignaturaForm.get('asignaturaId')?.hasError('required')) {
                      <mat-error>Seleccione una asignatura</mat-error>
                    }
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="full-width">
                    <mat-label><span class="required-field">Docente</span></mat-label>
                    <mat-select formControlName="docenteId" (selectionChange)="onDocenteChange($event.value)">
                      @for (doc of docentesAsignatura; track doc.id) {
                        <mat-option [value]="doc.id">{{ doc.nombres }} {{ doc.apellidos }}</mat-option>
                      }
                    </mat-select>
                    @if (asignaturaForm.get('docenteId')?.hasError('required')) {
                      <mat-error>Seleccione un docente</mat-error>
                    }
                  </mat-form-field>

                  <div class="step-actions">
                    <button mat-button routerLink="/estudiante">Cancelar</button>
                    <button mat-raised-button color="primary" matStepperNext [disabled]="asignaturaForm.invalid">
                      Siguiente
                    </button>
                  </div>
                </form>
              </mat-step>

              <!-- Paso 2: Tema y Motivo -->
              <mat-step [stepControl]="temaForm">
                <ng-template matStepLabel>Tema y Motivo</ng-template>
                <form [formGroup]="temaForm" class="step-content">
                  <mat-form-field appearance="outline" class="full-width">
                    <mat-label><span class="required-field">Tema de la tutoría</span></mat-label>
                    <input matInput formControlName="tema" placeholder="Ej: Patrones de diseño, Normalización, etc.">
                    @if (temaForm.get('tema')?.hasError('required')) {
                      <mat-error>El tema es requerido</mat-error>
                    }
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="full-width">
                    <mat-label>Motivo o descripción adicional</mat-label>
                    <textarea matInput formControlName="motivo" rows="4" 
                              placeholder="Describa brevemente el motivo de la solicitud o las dudas específicas..."></textarea>
                  </mat-form-field>

                  <div class="file-upload-section">
                    <p>Archivo adjunto (opcional)</p>
                    <div class="file-upload-area" (click)="fileInput.click()" 
                         (dragover)="onDragOver($event)" (drop)="onDrop($event)">
                      <mat-icon>cloud_upload</mat-icon>
                      <p>Arrastra un archivo o haz clic para seleccionar</p>
                      <span>PDF, DOC, DOCX, PNG, JPG (máx. 5MB)</span>
                    </div>
                    <input #fileInput type="file" hidden (change)="onFileSelected($event)"
                           accept=".pdf,.doc,.docx,.png,.jpg,.jpeg">
                    @if (archivoSeleccionado) {
                      <div class="selected-file">
                        <mat-icon>description</mat-icon>
                        <span>{{ archivoSeleccionado.name }}</span>
                        <button mat-icon-button (click)="removeFile()">
                          <mat-icon>close</mat-icon>
                        </button>
                      </div>
                    }
                  </div>

                  <div class="step-actions">
                    <button mat-button matStepperPrevious>Atrás</button>
                    <button mat-raised-button color="primary" matStepperNext [disabled]="temaForm.invalid">
                      Siguiente
                    </button>
                  </div>
                </form>
              </mat-step>

              <!-- Paso 3: Tipo y Modalidad (RF02, RF03) -->
              <mat-step [stepControl]="tipoForm">
                <ng-template matStepLabel>Tipo y Modalidad</ng-template>
                <form [formGroup]="tipoForm" class="step-content">
                  <div class="radio-section">
                    <label class="required-field">Tipo de sesión</label>
                    <mat-radio-group formControlName="tipo" class="radio-group">
                      <mat-radio-button value="individual">
                        <mat-icon>person</mat-icon>
                        Individual
                      </mat-radio-button>
                      <mat-radio-button value="grupal">
                        <mat-icon>group</mat-icon>
                        Grupal
                      </mat-radio-button>
                    </mat-radio-group>
                  </div>

                  @if (tipoForm.get('tipo')?.value === 'grupal') {
                    <div class="participantes-section">
                      <label>Seleccionar participantes del grupo</label>
                      <div class="estudiantes-list">
                        @for (est of estudiantesGrupo; track est.id) {
                          <mat-checkbox (change)="toggleParticipante(est, $event.checked)">
                            {{ est.nombres }} {{ est.apellidos }} ({{ est.matricula }})
                          </mat-checkbox>
                        }
                      </div>
                      <p class="help-text">Participantes seleccionados: {{ participantesSeleccionados.length }}</p>
                    </div>
                  }

                  <div class="radio-section">
                    <label class="required-field">Modalidad de la sesión</label>
                    <mat-radio-group formControlName="modalidad" class="radio-group">
                      @if (docenteSeleccionado?.modalidadTrabajo === 'presencial' || docenteSeleccionado?.modalidadTrabajo === 'ambas') {
                        <mat-radio-button value="presencial">
                          <mat-icon>location_on</mat-icon>
                          Presencial
                        </mat-radio-button>
                      }
                      @if (docenteSeleccionado?.modalidadTrabajo === 'virtual' || docenteSeleccionado?.modalidadTrabajo === 'ambas') {
                        <mat-radio-button value="virtual">
                          <mat-icon>videocam</mat-icon>
                          Virtual
                        </mat-radio-button>
                      }
                    </mat-radio-group>
                  </div>

                  <div class="step-actions">
                    <button mat-button matStepperPrevious>Atrás</button>
                    <button mat-raised-button color="primary" matStepperNext [disabled]="tipoForm.invalid">
                      Siguiente
                    </button>
                  </div>
                </form>
              </mat-step>

              <!-- Paso 4: Horario (RF21) -->
              <mat-step [stepControl]="horarioForm">
                <ng-template matStepLabel>Horario</ng-template>
                <form [formGroup]="horarioForm" class="step-content">
                  <mat-form-field appearance="outline" class="full-width">
                    <mat-label><span class="required-field">Fecha propuesta</span></mat-label>
                    <input matInput [matDatepicker]="picker" formControlName="fecha" [min]="fechaMinima">
                    <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
                    <mat-datepicker #picker></mat-datepicker>
                    @if (horarioForm.get('fecha')?.hasError('required')) {
                      <mat-error>Seleccione una fecha</mat-error>
                    }
                  </mat-form-field>

                  <div class="disponibilidad-section">
                    <label class="required-field">Horarios disponibles del docente</label>
                    @if (horariosDisponibles.length === 0) {
                      <div class="no-horarios">
                        <mat-icon>event_busy</mat-icon>
                        <p>No hay horarios disponibles para la fecha seleccionada</p>
                      </div>
                    } @else {
                      <div class="horarios-grid">
                        @for (bloque of bloquesDisponibles; track bloque.id) {
                          <div class="horario-chip" 
                               [class.selected]="horarioForm.get('bloqueHorarioId')?.value === bloque.id"
                               (click)="seleccionarBloque(bloque)">
                            <mat-icon>schedule</mat-icon>
                            <span>{{ bloque.horaInicio }} - {{ bloque.horaFin }}</span>
                          </div>
                        }
                      </div>
                    }
                  </div>

                  <div class="step-actions">
                    <button mat-button matStepperPrevious>Atrás</button>
                    <button mat-raised-button color="primary" matStepperNext [disabled]="horarioForm.invalid">
                      Siguiente
                    </button>
                  </div>
                </form>
              </mat-step>

              <!-- Paso 5: Confirmación -->
              <mat-step>
                <ng-template matStepLabel>Confirmar</ng-template>
                <div class="step-content confirmation">
                  <h3>Resumen de la Solicitud</h3>
                  
                  <div class="summary-grid">
                    <div class="summary-item">
                      <label>Asignatura:</label>
                      <span>{{ getAsignaturaNombre() }}</span>
                    </div>
                    <div class="summary-item">
                      <label>Docente:</label>
                      <span>{{ getDocenteNombre() }}</span>
                    </div>
                    <div class="summary-item">
                      <label>Tema:</label>
                      <span>{{ temaForm.get('tema')?.value }}</span>
                    </div>
                    <div class="summary-item">
                      <label>Tipo:</label>
                      <span>{{ tipoForm.get('tipo')?.value | titlecase }}</span>
                    </div>
                    <div class="summary-item">
                      <label>Modalidad:</label>
                      <span>{{ tipoForm.get('modalidad')?.value | titlecase }}</span>
                    </div>
                    <div class="summary-item">
                      <label>Fecha:</label>
                      <span>{{ horarioForm.get('fecha')?.value | date:'fullDate':'':'es' }}</span>
                    </div>
                    <div class="summary-item">
                      <label>Horario:</label>
                      <span>{{ getHorarioSeleccionado() }}</span>
                    </div>
                    @if (participantesSeleccionados.length > 0) {
                      <div class="summary-item full-width">
                        <label>Participantes:</label>
                        <span>{{ participantesSeleccionados.length }} estudiantes</span>
                      </div>
                    }
                  </div>

                  <div class="step-actions">
                    <button mat-button matStepperPrevious>Atrás</button>
                    <button mat-raised-button color="primary" (click)="enviarSolicitud()" [disabled]="enviando">
                      @if (enviando) {
                        <mat-spinner diameter="20"></mat-spinner>
                      } @else {
                        <mat-icon>send</mat-icon>
                        Enviar Solicitud
                      }
                    </button>
                  </div>
                </div>
              </mat-step>
            </mat-stepper>
          </mat-card-content>
        </mat-card>
      </div>
    </app-layout>
  `,
  styles: [`
    .form-card {
      max-width: 800px;
      margin: 0 auto;
    }

    mat-card-header {
      margin-bottom: 24px;
    }

    mat-card-header mat-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
      color: #1a5276;
    }

    .step-content {
      padding: 24px 0;
    }

    .full-width {
      width: 100%;
    }

    .radio-section {
      margin-bottom: 24px;
    }

    .radio-section label {
      display: block;
      margin-bottom: 12px;
      font-weight: 500;
      color: #2c3e50;
    }

    .radio-group {
      display: flex;
      gap: 24px;
    }

    .radio-group mat-radio-button {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .radio-group mat-icon {
      margin-right: 4px;
    }

    .participantes-section {
      background: #f5f6fa;
      padding: 16px;
      border-radius: 8px;
      margin-bottom: 24px;
    }

    .participantes-section label {
      display: block;
      margin-bottom: 12px;
      font-weight: 500;
    }

    .estudiantes-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .help-text {
      margin-top: 12px;
      color: #7f8c8d;
      font-size: 13px;
    }

    .file-upload-section {
      margin-bottom: 24px;
    }

    .file-upload-section > p {
      margin-bottom: 12px;
      font-weight: 500;
    }

    .selected-file {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 12px;
      padding: 8px 12px;
      background: #e8f5e9;
      border-radius: 4px;
    }

    .disponibilidad-section {
      margin-bottom: 24px;
    }

    .disponibilidad-section label {
      display: block;
      margin-bottom: 12px;
      font-weight: 500;
    }

    .horarios-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
      gap: 12px;
    }

    .horario-chip {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 16px;
      background: #f5f6fa;
      border: 2px solid transparent;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .horario-chip:hover {
      background: #e8f5e9;
      border-color: #2ecc71;
    }

    .horario-chip.selected {
      background: #2ecc71;
      color: white;
      border-color: #27ae60;
    }

    .horario-chip mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .no-horarios {
      text-align: center;
      padding: 32px;
      background: #fff3e0;
      border-radius: 8px;
    }

    .no-horarios mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #f39c12;
    }

    .confirmation h3 {
      margin-bottom: 24px;
      color: #1a5276;
    }

    .summary-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
      margin-bottom: 24px;
    }

    .summary-item {
      padding: 12px;
      background: #f5f6fa;
      border-radius: 8px;
    }

    .summary-item.full-width {
      grid-column: span 2;
    }

    .summary-item label {
      display: block;
      font-size: 12px;
      color: #7f8c8d;
      margin-bottom: 4px;
    }

    .summary-item span {
      font-weight: 500;
      color: #2c3e50;
    }

    .step-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      margin-top: 24px;
      padding-top: 16px;
      border-top: 1px solid #dfe6e9;
    }

    @media (max-width: 600px) {
      .radio-group {
        flex-direction: column;
      }

      .summary-grid {
        grid-template-columns: 1fr;
      }

      .summary-item.full-width {
        grid-column: span 1;
      }
    }
  `]
})
export class NuevaSolicitudComponent implements OnInit {
  menuItems: MenuItem[] = [
    { icon: 'dashboard', label: 'Dashboard', route: '/estudiante' },
    { icon: 'add_circle', label: 'Nueva Solicitud', route: '/estudiante/nueva-solicitud' },
    { icon: 'list_alt', label: 'Mis Solicitudes', route: '/estudiante/mis-solicitudes' },
    { icon: 'history', label: 'Historial', route: '/estudiante/historial' },
    { icon: 'settings', label: 'Preferencias', route: '/estudiante/preferencias' }
  ];

  asignaturaForm: FormGroup;
  temaForm: FormGroup;
  tipoForm: FormGroup;
  horarioForm: FormGroup;

  asignaturas: Asignatura[] = [];
  docentesAsignatura: Docente[] = [];
  docenteSeleccionado: Docente | null = null;
  estudiantesGrupo: Estudiante[] = [];
  participantesSeleccionados: Estudiante[] = [];
  horariosDisponibles: DisponibilidadDocente[] = [];
  bloquesDisponibles = BLOQUES_HORARIOS;
  archivoSeleccionado: File | null = null;
  fechaMinima = new Date();
  enviando = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private dataService: DataService,
    private solicitudService: SolicitudService,
    private notificacionService: NotificacionService
  ) {
    this.asignaturaForm = this.fb.group({
      asignaturaId: ['', Validators.required],
      docenteId: ['', Validators.required]
    });

    this.temaForm = this.fb.group({
      tema: ['', Validators.required],
      motivo: ['']
    });

    this.tipoForm = this.fb.group({
      tipo: ['individual', Validators.required],
      modalidad: ['', Validators.required]
    });

    this.horarioForm = this.fb.group({
      fecha: ['', Validators.required],
      bloqueHorarioId: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.asignaturas = this.dataService.getAsignaturas();
    const estudiante = this.authService.getEstudiante();
    if (estudiante) {
      this.estudiantesGrupo = this.dataService.getEstudiantesPorCursoParalelo(
        estudiante.carrera, estudiante.semestre, estudiante.paralelo
      ).filter(e => e.id !== estudiante.id);
    }
  }

  onAsignaturaChange(asignaturaId: string): void {
    this.docentesAsignatura = this.dataService.getDocentesPorAsignatura(asignaturaId);
    this.asignaturaForm.patchValue({ docenteId: '' });
    this.docenteSeleccionado = null;
  }

  onDocenteChange(docenteId: string): void {
    this.docenteSeleccionado = this.dataService.getDocenteById(docenteId) || null;
    if (this.docenteSeleccionado) {
      // Preseleccionar modalidad si solo hay una
      if (this.docenteSeleccionado.modalidadTrabajo === 'presencial') {
        this.tipoForm.patchValue({ modalidad: 'presencial' });
      } else if (this.docenteSeleccionado.modalidadTrabajo === 'virtual') {
        this.tipoForm.patchValue({ modalidad: 'virtual' });
      }
      this.horariosDisponibles = this.docenteSeleccionado.disponibilidad;
    }
  }

  toggleParticipante(estudiante: Estudiante, checked: boolean): void {
    if (checked) {
      this.participantesSeleccionados.push(estudiante);
    } else {
      this.participantesSeleccionados = this.participantesSeleccionados.filter(e => e.id !== estudiante.id);
    }
  }

  seleccionarBloque(bloque: any): void {
    this.horarioForm.patchValue({ bloqueHorarioId: bloque.id });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.archivoSeleccionado = input.files[0];
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
      this.archivoSeleccionado = event.dataTransfer.files[0];
    }
  }

  removeFile(): void {
    this.archivoSeleccionado = null;
  }

  getAsignaturaNombre(): string {
    const asig = this.asignaturas.find(a => a.id === this.asignaturaForm.get('asignaturaId')?.value);
    return asig?.nombre || '';
  }

  getDocenteNombre(): string {
    const doc = this.docentesAsignatura.find(d => d.id === this.asignaturaForm.get('docenteId')?.value);
    return doc ? `${doc.nombres} ${doc.apellidos}` : '';
  }

  getHorarioSeleccionado(): string {
    const bloque = BLOQUES_HORARIOS.find(b => b.id === this.horarioForm.get('bloqueHorarioId')?.value);
    return bloque ? `${bloque.horaInicio} - ${bloque.horaFin}` : '';
  }

  getDiaSemana(fecha: Date): DiaSemana {
    const dias: DiaSemana[] = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
    const dia = fecha.getDay();
    return dias[dia === 0 ? 6 : dia - 1];
  }

  async enviarSolicitud(): Promise<void> {
    this.enviando = true;
    
    const estudiante = this.authService.getEstudiante();
    const bloque = BLOQUES_HORARIOS.find(b => b.id === this.horarioForm.get('bloqueHorarioId')?.value);
    const fecha = this.horarioForm.get('fecha')?.value;

    try {
      await this.solicitudService.crearSolicitud({
        estudianteId: estudiante?.id,
        estudianteNombre: `${estudiante?.nombres} ${estudiante?.apellidos}`,
        docenteId: this.asignaturaForm.get('docenteId')?.value,
        docenteNombre: this.getDocenteNombre(),
        asignaturaId: this.asignaturaForm.get('asignaturaId')?.value,
        asignaturaNombre: this.getAsignaturaNombre(),
        tema: this.temaForm.get('tema')?.value,
        motivo: this.temaForm.get('motivo')?.value,
        tipo: this.tipoForm.get('tipo')?.value,
        modalidad: this.tipoForm.get('modalidad')?.value,
        fechaSolicitada: fecha,
        diaSemana: this.getDiaSemana(fecha),
        bloqueHorarioId: bloque?.id,
        horaInicio: bloque?.horaInicio,
        horaFin: bloque?.horaFin,
        participantes: this.participantesSeleccionados.map(e => ({
          estudianteId: e.id,
          estudianteNombre: `${e.nombres} ${e.apellidos}`,
          matricula: e.matricula,
          confirmado: false
        }))
      });

      this.notificacionService.mostrarExito('¡Solicitud enviada exitosamente!');
      this.router.navigate(['/estudiante/mis-solicitudes']);
    } catch (error) {
      this.notificacionService.mostrarError('Error al enviar la solicitud');
    } finally {
      this.enviando = false;
    }
  }
}
