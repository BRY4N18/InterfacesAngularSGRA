import { Injectable, signal } from '@angular/core';
import { 
  SolicitudRefuerzo, 
  EstadoSolicitud, 
  TipoSesion, 
  ModalidadSesion,
  ParticipanteSesion,
  FiltrosHistorial,
  EstadisticasRapidas,
  SesionAgrupada,
  Reprogramacion
} from '../models/solicitud.model';
import { DiaSemana } from '../models/usuario.model';

@Injectable({
  providedIn: 'root'
})
export class SolicitudService {
  // Hacer públicos los signals para acceso desde componentes
  readonly solicitudes = signal<SolicitudRefuerzo[]>([]);
  private sesionesAgrupadas = signal<SesionAgrupada[]>([]);

  constructor() {
    this.cargarDatosDemo();
  }

  /**
   * RF01 - Registrar nueva solicitud de refuerzo
   */
  crearSolicitud(solicitud: Partial<SolicitudRefuerzo>): Promise<SolicitudRefuerzo> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const nuevaSolicitud: SolicitudRefuerzo = {
          id: this.generateId(),
          estudianteId: solicitud.estudianteId!,
          estudianteNombre: solicitud.estudianteNombre!,
          docenteId: solicitud.docenteId!,
          docenteNombre: solicitud.docenteNombre!,
          asignaturaId: solicitud.asignaturaId!,
          asignaturaNombre: solicitud.asignaturaNombre!,
          tema: solicitud.tema!,
          motivo: solicitud.motivo,
          tipo: solicitud.tipo!,
          modalidad: solicitud.modalidad!,
          fechaSolicitada: solicitud.fechaSolicitada!,
          diaSemana: solicitud.diaSemana!,
          bloqueHorarioId: solicitud.bloqueHorarioId!,
          horaInicio: solicitud.horaInicio!,
          horaFin: solicitud.horaFin!,
          participantes: solicitud.participantes || [],
          archivoAdjunto: solicitud.archivoAdjunto,
          estado: 'pendiente',
          fechaCreacion: new Date(),
          fechaActualizacion: new Date()
        };

        this.solicitudes.update(sols => [...sols, nuevaSolicitud]);
        resolve(nuevaSolicitud);
      }, 500);
    });
  }

  /**
   * RF04 - Obtener solicitudes por estudiante
   */
  getSolicitudesPorEstudiante(estudianteId: string): SolicitudRefuerzo[] {
    return this.solicitudes().filter(s => s.estudianteId === estudianteId);
  }

  /**
   * Obtener solicitudes por docente
   */
  getSolicitudesPorDocente(docenteId: string): SolicitudRefuerzo[] {
    return this.solicitudes().filter(s => s.docenteId === docenteId);
  }

  /**
   * Obtener solicitudes pendientes por docente
   */
  getSolicitudesPendientes(docenteId: string): SolicitudRefuerzo[] {
    return this.solicitudes().filter(
      s => s.docenteId === docenteId && s.estado === 'pendiente'
    );
  }

  /**
   * RF10 - Aceptar solicitud
   */
  aceptarSolicitud(
    solicitudId: string, 
    duracionBloques: number,
    espacioId?: string,
    espacioNombre?: string,
    enlaceVirtual?: string
  ): Promise<SolicitudRefuerzo> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        this.solicitudes.update(sols => {
          const index = sols.findIndex(s => s.id === solicitudId);
          if (index === -1) {
            reject(new Error('Solicitud no encontrada'));
            return sols;
          }
          
          const solicitud = { ...sols[index] };
          solicitud.estado = solicitud.modalidad === 'presencial' ? 'espera_espacio' : 'aceptada';
          solicitud.duracionBloques = duracionBloques;
          solicitud.espacioId = espacioId;
          solicitud.espacioNombre = espacioNombre;
          solicitud.enlaceVirtual = enlaceVirtual;
          solicitud.fechaActualizacion = new Date();
          
          const newSols = [...sols];
          newSols[index] = solicitud;
          resolve(solicitud);
          return newSols;
        });
      }, 500);
    });
  }

  /**
   * RF10 - Rechazar solicitud
   */
  rechazarSolicitud(solicitudId: string, motivo: string): Promise<SolicitudRefuerzo> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        this.solicitudes.update(sols => {
          const index = sols.findIndex(s => s.id === solicitudId);
          if (index === -1) {
            reject(new Error('Solicitud no encontrada'));
            return sols;
          }
          
          const solicitud = { ...sols[index] };
          solicitud.estado = 'rechazada';
          solicitud.motivoRechazo = motivo;
          solicitud.fechaActualizacion = new Date();
          
          const newSols = [...sols];
          newSols[index] = solicitud;
          resolve(solicitud);
          return newSols;
        });
      }, 500);
    });
  }

  /**
   * RF14 - Cancelar sesión
   */
  cancelarSolicitud(solicitudId: string, motivo: string): Promise<SolicitudRefuerzo> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        this.solicitudes.update(sols => {
          const index = sols.findIndex(s => s.id === solicitudId);
          if (index === -1) {
            reject(new Error('Solicitud no encontrada'));
            return sols;
          }
          
          const solicitud = { ...sols[index] };
          if (solicitud.estado !== 'aceptada' && solicitud.estado !== 'espera_espacio') {
            reject(new Error('Solo se pueden cancelar sesiones aceptadas'));
            return sols;
          }
          
          solicitud.estado = 'cancelada';
          solicitud.motivoCancelacion = motivo;
          solicitud.fechaActualizacion = new Date();
          
          const newSols = [...sols];
          newSols[index] = solicitud;
          resolve(solicitud);
          return newSols;
        });
      }, 500);
    });
  }

  /**
   * Cambiar estado genérico de una solicitud
   */
  cambiarEstadoSolicitud(solicitudId: string, nuevoEstado: EstadoSolicitud): Promise<SolicitudRefuerzo> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        this.solicitudes.update(sols => {
          const index = sols.findIndex(s => s.id === solicitudId);
          if (index === -1) {
            reject(new Error('Solicitud no encontrada'));
            return sols;
          }
          
          const solicitud = { ...sols[index] };
          solicitud.estado = nuevoEstado;
          solicitud.fechaActualizacion = new Date();
          
          const newSols = [...sols];
          newSols[index] = solicitud;
          resolve(solicitud);
          return newSols;
        });
      }, 500);
    });
  }

  /**
   * RF10/RF22 - Reprogramar solicitud
   */
  reprogramarSolicitud(
    solicitudId: string,
    nuevaFecha: Date,
    nuevoHorarioInicio: string,
    nuevoHorarioFin: string,
    motivo: string
  ): Promise<SolicitudRefuerzo> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        this.solicitudes.update(sols => {
          const index = sols.findIndex(s => s.id === solicitudId);
          if (index === -1) {
            reject(new Error('Solicitud no encontrada'));
            return sols;
          }
          
          const solicitud = { ...sols[index] };
          const reprogramacion: Reprogramacion = {
            id: this.generateId(),
            fechaAnterior: solicitud.fechaSolicitada,
            horaAnterior: solicitud.horaInicio,
            fechaNueva: nuevaFecha,
            horaNueva: nuevoHorarioInicio,
            motivo: motivo,
            fechaReprogramacion: new Date()
          };
          
          solicitud.reprogramaciones = [...(solicitud.reprogramaciones || []), reprogramacion];
          solicitud.fechaSolicitada = nuevaFecha;
          solicitud.horaInicio = nuevoHorarioInicio;
          solicitud.horaFin = nuevoHorarioFin;
          solicitud.estado = 'reprogramada';
          solicitud.fechaActualizacion = new Date();
          
          const newSols = [...sols];
          newSols[index] = solicitud;
          resolve(solicitud);
          return newSols;
        });
      }, 500);
    });
  }

  /**
   * RF12 - Agrupar sesiones
   */
  agruparSesiones(
    solicitudesIds: string[],
    docenteId: string,
    asignaturaId: string,
    tema: string,
    fecha: Date,
    horaInicio: string,
    horaFin: string,
    duracionBloques: number,
    modalidad: ModalidadSesion,
    espacioId?: string,
    enlaceVirtual?: string
  ): Promise<SesionAgrupada> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const participantes: ParticipanteSesion[] = [];
        const solicitudesActuales = this.solicitudes();
        
        solicitudesIds.forEach(id => {
          const sol = solicitudesActuales.find(s => s.id === id);
          if (sol) {
            participantes.push({
              estudianteId: sol.estudianteId,
              estudianteNombre: sol.estudianteNombre,
              matricula: '',
              confirmado: false
            });
            if (sol.participantes) {
              participantes.push(...sol.participantes);
            }
          }
        });

        const sesionAgrupada: SesionAgrupada = {
          id: this.generateId(),
          solicitudesIds,
          docenteId,
          asignaturaId,
          tema,
          fechaProgramada: fecha,
          horaInicio,
          horaFin,
          duracionBloques,
          modalidad,
          espacioId,
          enlaceVirtual,
          participantes,
          estado: modalidad === 'presencial' ? 'espera_espacio' : 'aceptada',
          fechaCreacion: new Date()
        };

        this.solicitudes.update(sols => {
          return sols.map(s => {
            if (solicitudesIds.includes(s.id)) {
              return {
                ...s,
                estado: 'reprogramada' as EstadoSolicitud,
                sesionAgrupadaId: sesionAgrupada.id,
                esSesionAgrupada: true,
                fechaActualizacion: new Date()
              };
            }
            return s;
          });
        });

        this.sesionesAgrupadas.update(sas => [...sas, sesionAgrupada]);
        resolve(sesionAgrupada);
      }, 500);
    });
  }

  /**
   * Marcar solicitud como realizada
   */
  marcarComoRealizada(solicitudId: string): Promise<SolicitudRefuerzo> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        this.solicitudes.update(sols => {
          const index = sols.findIndex(s => s.id === solicitudId);
          if (index === -1) {
            reject(new Error('Solicitud no encontrada'));
            return sols;
          }
          
          const solicitud = { ...sols[index] };
          solicitud.estado = 'realizada';
          solicitud.fechaActualizacion = new Date();
          
          const newSols = [...sols];
          newSols[index] = solicitud;
          resolve(solicitud);
          return newSols;
        });
      }, 500);
    });
  }

  /**
   * Confirmar espacio (coordinación) - RF13
   */
  confirmarEspacio(solicitudId: string): Promise<SolicitudRefuerzo> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        this.solicitudes.update(sols => {
          const index = sols.findIndex(s => s.id === solicitudId);
          if (index === -1) {
            reject(new Error('Solicitud no encontrada'));
            return sols;
          }
          
          const solicitud = { ...sols[index] };
          solicitud.estado = 'aceptada';
          solicitud.fechaActualizacion = new Date();
          
          const newSols = [...sols];
          newSols[index] = solicitud;
          resolve(solicitud);
          return newSols;
        });
      }, 500);
    });
  }

  /**
   * Rechazar espacio (coordinación) - RF13
   */
  rechazarEspacio(solicitudId: string, motivo: string): Promise<SolicitudRefuerzo> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        this.solicitudes.update(sols => {
          const index = sols.findIndex(s => s.id === solicitudId);
          if (index === -1) {
            reject(new Error('Solicitud no encontrada'));
            return sols;
          }
          
          const solicitud = { ...sols[index] };
          solicitud.estado = 'pendiente';
          solicitud.motivoRechazo = motivo;
          solicitud.fechaActualizacion = new Date();
          
          const newSols = [...sols];
          newSols[index] = solicitud;
          resolve(solicitud);
          return newSols;
        });
      }, 500);
    });
  }

  /**
   * RF05 - Obtener historial con filtros
   */
  getHistorial(filtros: FiltrosHistorial): SolicitudRefuerzo[] {
    let resultado = this.solicitudes();

    if (filtros.estudianteId) {
      resultado = resultado.filter(s => s.estudianteId === filtros.estudianteId);
    }
    if (filtros.docenteId) {
      resultado = resultado.filter(s => s.docenteId === filtros.docenteId);
    }
    if (filtros.estado) {
      resultado = resultado.filter(s => s.estado === filtros.estado);
    }
    if (filtros.tipo) {
      resultado = resultado.filter(s => s.tipo === filtros.tipo);
    }
    if (filtros.modalidad) {
      resultado = resultado.filter(s => s.modalidad === filtros.modalidad);
    }
    if (filtros.asignaturaId) {
      resultado = resultado.filter(s => s.asignaturaId === filtros.asignaturaId);
    }
    if (filtros.fechaDesde) {
      resultado = resultado.filter(s => new Date(s.fechaSolicitada) >= filtros.fechaDesde!);
    }
    if (filtros.fechaHasta) {
      resultado = resultado.filter(s => new Date(s.fechaSolicitada) <= filtros.fechaHasta!);
    }

    return resultado.sort((a, b) => 
      new Date(b.fechaCreacion).getTime() - new Date(a.fechaCreacion).getTime()
    );
  }

  /**
   * RF24 - Obtener estadísticas rápidas
   */
  getEstadisticas(userId?: string, rol?: string): EstadisticasRapidas {
    let solicitudes = this.solicitudes();
    
    if (userId && rol === 'estudiante') {
      solicitudes = solicitudes.filter(s => s.estudianteId === userId);
    } else if (userId && rol === 'docente') {
      solicitudes = solicitudes.filter(s => s.docenteId === userId);
    }

    const ahora = new Date();
    const inicioMes = new Date(ahora.getFullYear(), ahora.getMonth(), 1);

    return {
      totalSolicitudes: solicitudes.length,
      solicitudesPendientes: solicitudes.filter(s => s.estado === 'pendiente').length,
      solicitudesAceptadas: solicitudes.filter(s => s.estado === 'aceptada' || s.estado === 'espera_espacio').length,
      solicitudesRealizadas: solicitudes.filter(s => s.estado === 'realizada').length,
      solicitudesRechazadas: solicitudes.filter(s => s.estado === 'rechazada').length,
      sesionesEsteMes: solicitudes.filter(s => 
        s.estado === 'realizada' && new Date(s.fechaSolicitada) >= inicioMes
      ).length,
      proximasSesiones: solicitudes.filter(s => 
        (s.estado === 'aceptada' || s.estado === 'espera_espacio') && 
        new Date(s.fechaSolicitada) >= ahora
      ).length
    };
  }

  /**
   * Obtener solicitud por ID
   */
  getSolicitudById(id: string): SolicitudRefuerzo | undefined {
    return this.solicitudes().find(s => s.id === id);
  }

  /**
   * Obtener todas las solicitudes (para coordinación)
   */
  getAllSolicitudes(): SolicitudRefuerzo[] {
    return this.solicitudes();
  }

  /**
   * Obtener solicitudes en espera de espacio
   */
  getSolicitudesEsperandoEspacio(): SolicitudRefuerzo[] {
    return this.solicitudes().filter(s => s.estado === 'espera_espacio');
  }

  private generateId(): string {
    return 'sol-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  }

  private cargarDatosDemo(): void {
    const solicitudesDemo: SolicitudRefuerzo[] = [
      {
        id: 'sol-demo-001',
        estudianteId: 'est-001',
        estudianteNombre: 'Juan Carlos Pérez García',
        docenteId: 'doc-001',
        docenteNombre: 'María Elena Rodríguez López',
        asignaturaId: 'asig-001',
        asignaturaNombre: 'Programación Avanzada',
        tema: 'Patrones de Diseño',
        motivo: 'Dificultad en comprender el patrón Singleton',
        tipo: 'individual',
        modalidad: 'presencial',
        fechaSolicitada: new Date(2026, 0, 15, 10, 0),
        diaSemana: 'miercoles',
        bloqueHorarioId: '4',
        horaInicio: '10:00',
        horaFin: '11:00',
        estado: 'pendiente',
        fechaCreacion: new Date(2026, 0, 8),
        fechaActualizacion: new Date(2026, 0, 8),
        estudiante: { id: 'est-001', nombres: 'Juan Carlos', apellidos: 'Pérez García', correo: 'jcperez@uteq.edu.ec', matricula: '2024-001' },
        docente: { id: 'doc-001', nombres: 'María Elena', apellidos: 'Rodríguez López' },
        asignatura: { id: 'asig-001', nombre: 'Programación Avanzada', codigo: 'INF301' }
      },
      {
        id: 'sol-demo-002',
        estudianteId: 'est-001',
        estudianteNombre: 'Juan Carlos Pérez García',
        docenteId: 'doc-001',
        docenteNombre: 'María Elena Rodríguez López',
        asignaturaId: 'asig-002',
        asignaturaNombre: 'Base de Datos',
        tema: 'Normalización',
        motivo: 'Ejercicios de tercera forma normal',
        tipo: 'grupal',
        modalidad: 'virtual',
        fechaSolicitada: new Date(2026, 0, 20, 14, 0),
        diaSemana: 'lunes',
        bloqueHorarioId: '7',
        horaInicio: '14:00',
        horaFin: '15:00',
        participantes: [
          { estudianteId: 'est-002', estudianteNombre: 'Ana María López', nombreCompleto: 'Ana María López', matricula: '2024-002', confirmado: true },
          { estudianteId: 'est-003', estudianteNombre: 'Pedro Sánchez', nombreCompleto: 'Pedro Sánchez', matricula: '2024-003', confirmado: false }
        ],
        estado: 'aceptada',
        fechaCreacion: new Date(2026, 0, 5),
        fechaActualizacion: new Date(2026, 0, 6),
        enlaceVirtual: 'https://meet.google.com/abc-defg-hij',
        duracionBloques: 2,
        estudiante: { id: 'est-001', nombres: 'Juan Carlos', apellidos: 'Pérez García', correo: 'jcperez@uteq.edu.ec', matricula: '2024-001' },
        docente: { id: 'doc-001', nombres: 'María Elena', apellidos: 'Rodríguez López' },
        asignatura: { id: 'asig-002', nombre: 'Base de Datos', codigo: 'INF302' }
      },
      {
        id: 'sol-demo-003',
        estudianteId: 'est-001',
        estudianteNombre: 'Juan Carlos Pérez García',
        docenteId: 'doc-001',
        docenteNombre: 'María Elena Rodríguez López',
        asignaturaId: 'asig-003',
        asignaturaNombre: 'Ingeniería de Software',
        tema: 'Metodologías Ágiles',
        tipo: 'individual',
        modalidad: 'presencial',
        fechaSolicitada: new Date(2025, 11, 15, 9, 0),
        diaSemana: 'viernes',
        bloqueHorarioId: '3',
        horaInicio: '09:00',
        horaFin: '10:00',
        estado: 'realizada',
        fechaCreacion: new Date(2025, 11, 10),
        fechaActualizacion: new Date(2025, 11, 15),
        duracionBloques: 1,
        espacioId: 'esp-001',
        espacioNombre: 'Aula 101',
        estudiante: { id: 'est-001', nombres: 'Juan Carlos', apellidos: 'Pérez García', correo: 'jcperez@uteq.edu.ec', matricula: '2024-001' },
        docente: { id: 'doc-001', nombres: 'María Elena', apellidos: 'Rodríguez López' },
        asignatura: { id: 'asig-003', nombre: 'Ingeniería de Software', codigo: 'INF303' }
      },
      {
        id: 'sol-demo-004',
        estudianteId: 'est-001',
        estudianteNombre: 'Juan Carlos Pérez García',
        docenteId: 'doc-001',
        docenteNombre: 'María Elena Rodríguez López',
        asignaturaId: 'asig-001',
        asignaturaNombre: 'Programación Avanzada',
        tema: 'Interfaces y Clases Abstractas',
        tipo: 'individual',
        modalidad: 'presencial',
        fechaSolicitada: new Date(2026, 0, 18, 11, 0),
        diaSemana: 'viernes',
        bloqueHorarioId: '5',
        horaInicio: '11:00',
        horaFin: '12:00',
        estado: 'espera_espacio',
        fechaCreacion: new Date(2026, 0, 7),
        fechaActualizacion: new Date(2026, 0, 8),
        duracionBloques: 1,
        espacioId: 'esp-002',
        espacioNombre: 'Laboratorio 201',
        estudiante: { id: 'est-001', nombres: 'Juan Carlos', apellidos: 'Pérez García', correo: 'jcperez@uteq.edu.ec', matricula: '2024-001' },
        docente: { id: 'doc-001', nombres: 'María Elena', apellidos: 'Rodríguez López' },
        asignatura: { id: 'asig-001', nombre: 'Programación Avanzada', codigo: 'INF301' }
      }
    ];

    this.solicitudes.set(solicitudesDemo);
  }
}
