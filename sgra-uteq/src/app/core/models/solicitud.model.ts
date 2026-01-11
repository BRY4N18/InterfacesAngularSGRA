import { DiaSemana, Estudiante, Docente, Asignatura, EspacioFisico, BloqueHorario } from './usuario.model';

// Modelo de Solicitud de Refuerzo Académico
export interface SolicitudRefuerzo {
  id: string;
  estudianteId: string;
  estudianteNombre: string;
  docenteId: string;
  docenteNombre: string;
  asignaturaId: string;
  asignaturaNombre: string;
  tema: string;
  motivo?: string;
  
  // Objetos relacionados (opcionales, para componentes de vista)
  estudiante?: { id: string; nombres: string; apellidos: string; correo: string; matricula?: string };
  docente?: { id: string; nombres: string; apellidos: string };
  asignatura?: { id: string; nombre: string; codigo: string };
  
  // Tipo y modalidad
  tipo: TipoSesion;
  modalidad: ModalidadSesion;
  
  // Horario solicitado
  fechaSolicitada: Date;
  diaSemana: DiaSemana;
  bloqueHorarioId: string;
  horaInicio: string;
  horaFin: string;
  
  // Horarios preferidos
  horariosPreferidos?: BloqueHorario[];
  
  // Para sesiones grupales
  participantes?: ParticipanteSesion[];
  
  // Archivo adjunto
  archivoAdjunto?: ArchivoAdjunto;
  
  // Estado y seguimiento
  estado: EstadoSolicitud;
  fechaCreacion: Date;
  fechaActualizacion: Date;
  
  // Datos de la sesión programada
  fechaProgramada?: Date;
  horaProgramada?: string;
  duracionBloques?: number;
  espacioId?: string;
  espacioNombre?: string;
  espacioAsignado?: EspacioFisico;
  enlaceVirtual?: string;
  
  // Observaciones
  observaciones?: string;
  
  // Datos de reprogramación
  reprogramaciones?: Reprogramacion[];
  
  // Motivo de rechazo o cancelación
  motivoRechazo?: string;
  motivoCancelacion?: string;
  
  // Datos de agrupación
  sesionAgrupadaId?: string;
  esSesionAgrupada?: boolean;
}

export type TipoSesion = 'individual' | 'grupal';
export type ModalidadSesion = 'presencial' | 'virtual';

export type EstadoSolicitud = 
  | 'pendiente'
  | 'aceptada'
  | 'rechazada'
  | 'cancelada'
  | 'realizada'
  | 'reprogramada'
  | 'espera_espacio'
  | 'programada'
  | 'completada';

// Participante en sesión grupal
export interface ParticipanteSesion {
  estudianteId: string;
  estudianteNombre?: string;
  nombreCompleto?: string;
  matricula: string;
  confirmado: boolean;
  fechaConfirmacion?: Date;
  asistio?: boolean;
}

// Archivo adjunto
export interface ArchivoAdjunto {
  nombre: string;
  tipo: string;
  tamanio: number;
  url: string;
  fechaCarga: Date;
}

// Reprogramación
export interface Reprogramacion {
  id: string;
  fechaAnterior: Date;
  horaAnterior: string;
  fechaNueva: Date;
  horaNueva: string;
  motivo: string;
  fechaReprogramacion: Date;
  aceptadaPorEstudiante?: boolean;
}

// Modelo de Sesión Realizada
export interface SesionRealizada {
  id: string;
  solicitudId: string;
  docenteId: string;
  fecha: Date;
  horaInicio: string;
  horaFin: string;
  duracionMinutos: number;
  
  // Asistencia
  asistenciaAbierta: boolean;
  fechaAperturaAsistencia?: Date;
  fechaCierreAsistencia?: Date;
  asistentes: AsistenteSesion[];
  
  // Observaciones
  observaciones: string;
  temasAbordados: string[];
  resultados?: string;
  recomendaciones?: string;
  
  // Archivos de soporte
  archivosAdjuntos?: ArchivoAdjunto[];
}

// Asistente a sesión
export interface AsistenteSesion {
  estudianteId: string;
  estudianteNombre: string;
  matricula: string;
  horaRegistro: Date;
  validadoPorDocente: boolean;
}

// Sesión Agrupada
export interface SesionAgrupada {
  id: string;
  solicitudesIds: string[];
  docenteId: string;
  asignaturaId: string;
  tema: string;
  fechaProgramada: Date;
  horaInicio: string;
  horaFin: string;
  duracionBloques: number;
  modalidad: ModalidadSesion;
  espacioId?: string;
  enlaceVirtual?: string;
  participantes: ParticipanteSesion[];
  estado: EstadoSolicitud;
  fechaCreacion: Date;
}

// Filtros para historial
export interface FiltrosHistorial {
  fechaDesde?: Date;
  fechaHasta?: Date;
  estado?: EstadoSolicitud;
  tipo?: TipoSesion;
  modalidad?: ModalidadSesion;
  asignaturaId?: string;
  docenteId?: string;
  estudianteId?: string;
}

// Estadísticas rápidas
export interface EstadisticasRapidas {
  totalSolicitudes: number;
  solicitudesPendientes: number;
  solicitudesAceptadas: number;
  solicitudesRealizadas: number;
  solicitudesRechazadas: number;
  sesionesEsteMes: number;
  proximasSesiones: number;
}

export interface EstadisticasCoordinacion extends EstadisticasRapidas {
  espaciosOcupados: number;
  espaciosLibres: number;
  porcentajeOcupacion: number;
  solicitudesEsperandoEspacio: number;
}
