import { Injectable, signal } from '@angular/core';
import { 
  Asignatura, 
  Docente, 
  Estudiante, 
  DisponibilidadDocente,
  DiaSemana,
  BLOQUES_HORARIOS,
  ModalidadTrabajo
} from '../models';

@Injectable({
  providedIn: 'root'
})
export class DataService {
  readonly asignaturas = signal<Asignatura[]>([]);
  readonly docentes = signal<Docente[]>([]);
  private estudiantes = signal<Estudiante[]>([]);

  constructor() {
    this.cargarDatosDemo();
  }

  // ============ ASIGNATURAS ============
  getAsignaturas(): Asignatura[] {
    return this.asignaturas();
  }

  getAsignaturaById(id: string): Asignatura | undefined {
    return this.asignaturas().find(a => a.id === id);
  }

  getAsignaturasPorCarrera(carrera: string): Asignatura[] {
    return this.asignaturas().filter(a => a.carrera === carrera);
  }

  getAsignaturasPorDocente(docenteId: string): Asignatura[] {
    return this.asignaturas().filter(a => a.docenteIds.includes(docenteId));
  }

  // ============ DOCENTES ============
  getDocentes(): Docente[] {
    return this.docentes();
  }

  getDocenteById(id: string): Docente | undefined {
    return this.docentes().find(d => d.id === id);
  }

  getDocentesPorAsignatura(asignaturaId: string): Docente[] {
    const asignatura = this.getAsignaturaById(asignaturaId);
    if (!asignatura) return [];
    return this.docentes().filter(d => asignatura.docenteIds.includes(d.id));
  }

  /**
   * RF08 - Obtener disponibilidad del docente
   */
  getDisponibilidadDocente(docenteId: string): DisponibilidadDocente[] {
    const docente = this.getDocenteById(docenteId);
    return docente?.disponibilidad || [];
  }

  /**
   * RF08 - Actualizar disponibilidad del docente
   */
  actualizarDisponibilidad(docenteId: string, disponibilidad: DisponibilidadDocente[]): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        this.docentes.update(docs => {
          return docs.map(d => {
            if (d.id === docenteId) {
              return { ...d, disponibilidad };
            }
            return d;
          });
        });
        resolve(true);
      }, 500);
    });
  }

  /**
   * RF09 - Actualizar modalidad de trabajo del docente
   */
  actualizarModalidadTrabajo(docenteId: string, modalidad: ModalidadTrabajo): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        this.docentes.update(docs => {
          return docs.map(d => {
            if (d.id === docenteId) {
              return { ...d, modalidadTrabajo: modalidad };
            }
            return d;
          });
        });
        resolve(true);
      }, 500);
    });
  }

  /**
   * RF21 - Obtener horarios disponibles del docente (excluyendo ocupados)
   */
  getHorariosDisponibles(docenteId: string, fecha: Date): DisponibilidadDocente[] {
    const disponibilidad = this.getDisponibilidadDocente(docenteId);
    const diaSemana = this.getDiaSemana(fecha);
    
    return disponibilidad.filter(d => 
      d.diaSemana === diaSemana && !d.ocupado
    );
  }

  // ============ ESTUDIANTES ============
  getEstudiantes(): Estudiante[] {
    return this.estudiantes();
  }

  getEstudianteById(id: string): Estudiante | undefined {
    return this.estudiantes().find(e => e.id === id);
  }

  getEstudiantesPorCursoParalelo(carrera: string, semestre: number, paralelo: string): Estudiante[] {
    return this.estudiantes().filter(e => 
      e.carrera === carrera && e.semestre === semestre && e.paralelo === paralelo
    );
  }

  // ============ UTILIDADES ============
  private getDiaSemana(fecha: Date): DiaSemana {
    const dias: DiaSemana[] = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
    const dia = fecha.getDay();
    return dias[dia === 0 ? 6 : dia - 1];
  }

  getBloqueHorario(id: string) {
    return BLOQUES_HORARIOS.find(b => b.id === id);
  }

  getAllBloquesHorarios() {
    return BLOQUES_HORARIOS;
  }

  private cargarDatosDemo(): void {
    // Asignaturas demo
    this.asignaturas.set([
      {
        id: 'asig-001',
        codigo: 'PROG-301',
        nombre: 'Programación Avanzada',
        carrera: 'Ingeniería en Sistemas',
        semestre: 5,
        docenteIds: ['doc-001']
      },
      {
        id: 'asig-002',
        codigo: 'BD-301',
        nombre: 'Base de Datos',
        carrera: 'Ingeniería en Sistemas',
        semestre: 5,
        docenteIds: ['doc-001']
      },
      {
        id: 'asig-003',
        codigo: 'IS-401',
        nombre: 'Ingeniería de Software',
        carrera: 'Ingeniería en Sistemas',
        semestre: 6,
        docenteIds: ['doc-001']
      },
      {
        id: 'asig-004',
        codigo: 'REDES-301',
        nombre: 'Redes de Computadoras',
        carrera: 'Ingeniería en Sistemas',
        semestre: 5,
        docenteIds: ['doc-002']
      }
    ]);

    // Docentes demo
    this.docentes.set([
      {
        id: 'doc-001',
        cedula: '0987654321',
        nombres: 'María Elena',
        apellidos: 'Rodríguez López',
        email: 'docente@uteq.edu.ec',
        telefono: '0998765432',
        rol: 'docente',
        activo: true,
        preferenciaNotificacion: 'email',
        frecuenciaRecordatorio: '3horas',
        codigoDocente: 'DOC-2024-001',
        facultad: 'Ciencias de la Ingeniería',
        asignaturas: ['Programación Avanzada', 'Base de Datos', 'Ingeniería de Software'],
        modalidadTrabajo: 'ambas',
        disponibilidad: [
          { id: 'd1', docenteId: 'doc-001', diaSemana: 'lunes', horaInicio: '08:00', horaFin: '12:00', ocupado: false },
          { id: 'd2', docenteId: 'doc-001', diaSemana: 'lunes', horaInicio: '14:00', horaFin: '17:00', ocupado: false },
          { id: 'd3', docenteId: 'doc-001', diaSemana: 'miercoles', horaInicio: '09:00', horaFin: '12:00', ocupado: false },
          { id: 'd4', docenteId: 'doc-001', diaSemana: 'miercoles', horaInicio: '14:00', horaFin: '16:00', ocupado: false },
          { id: 'd5', docenteId: 'doc-001', diaSemana: 'viernes', horaInicio: '08:00', horaFin: '11:00', ocupado: false }
        ]
      } as Docente,
      {
        id: 'doc-002',
        cedula: '1122334455',
        nombres: 'Pedro Luis',
        apellidos: 'García Mendoza',
        email: 'pgarcia@uteq.edu.ec',
        telefono: '0987123456',
        rol: 'docente',
        activo: true,
        preferenciaNotificacion: 'whatsapp',
        frecuenciaRecordatorio: '1dia',
        codigoDocente: 'DOC-2024-002',
        facultad: 'Ciencias de la Ingeniería',
        asignaturas: ['Redes de Computadoras'],
        modalidadTrabajo: 'presencial',
        disponibilidad: [
          { id: 'd6', docenteId: 'doc-002', diaSemana: 'martes', horaInicio: '10:00', horaFin: '13:00', ocupado: false },
          { id: 'd7', docenteId: 'doc-002', diaSemana: 'jueves', horaInicio: '14:00', horaFin: '17:00', ocupado: false }
        ]
      } as Docente
    ]);

    // Estudiantes demo
    this.estudiantes.set([
      {
        id: 'est-001',
        cedula: '1234567890',
        nombres: 'Juan Carlos',
        apellidos: 'Pérez García',
        email: 'estudiante@uteq.edu.ec',
        telefono: '0987654321',
        rol: 'estudiante',
        activo: true,
        preferenciaNotificacion: 'email',
        frecuenciaRecordatorio: '1dia',
        matricula: '2024-001',
        carrera: 'Ingeniería en Sistemas',
        semestre: 5,
        paralelo: 'A',
        horarioClases: []
      } as Estudiante,
      {
        id: 'est-002',
        cedula: '0987654321',
        nombres: 'Ana María',
        apellidos: 'López Vera',
        email: 'alopez@uteq.edu.ec',
        telefono: '0976543210',
        rol: 'estudiante',
        activo: true,
        preferenciaNotificacion: 'whatsapp',
        frecuenciaRecordatorio: '3horas',
        matricula: '2024-002',
        carrera: 'Ingeniería en Sistemas',
        semestre: 5,
        paralelo: 'A',
        horarioClases: []
      } as Estudiante,
      {
        id: 'est-003',
        cedula: '1357924680',
        nombres: 'Pedro Antonio',
        apellidos: 'Sánchez Mora',
        email: 'psanchez@uteq.edu.ec',
        telefono: '0965432109',
        rol: 'estudiante',
        activo: true,
        preferenciaNotificacion: 'email',
        frecuenciaRecordatorio: '1hora',
        matricula: '2024-003',
        carrera: 'Ingeniería en Sistemas',
        semestre: 5,
        paralelo: 'A',
        horarioClases: []
      } as Estudiante
    ]);
  }
}
