// Modelo de Usuario base
export interface Usuario {
  id: string;
  cedula: string;
  nombres: string;
  apellidos: string;
  email: string;
  telefono?: string;
  rol: RolUsuario;
  activo: boolean;
  preferenciaNotificacion: CanalNotificacion;
  frecuenciaRecordatorio: FrecuenciaRecordatorio;
}

export type RolUsuario = 'estudiante' | 'docente' | 'coordinacion';

export type CanalNotificacion = 'email' | 'whatsapp';

export type FrecuenciaRecordatorio = '1hora' | '3horas' | '1dia' | '1semana';

// Modelo de Estudiante
export interface Estudiante extends Usuario {
  rol: 'estudiante';
  matricula: string;
  carrera: string;
  semestre: number;
  paralelo: string;
  horarioClases: HorarioClase[];
}

// Modelo de Docente
export interface Docente extends Usuario {
  rol: 'docente';
  codigoDocente: string;
  facultad: string;
  asignaturas: string[];
  modalidadTrabajo: ModalidadTrabajo;
  disponibilidad: DisponibilidadDocente[];
}

export type ModalidadTrabajo = 'presencial' | 'virtual' | 'ambas';

// Modelo de Disponibilidad del Docente
export interface DisponibilidadDocente {
  id: string;
  docenteId: string;
  diaSemana: DiaSemana;
  horaInicio: string; // formato HH:mm
  horaFin: string;    // formato HH:mm
  ocupado: boolean;
}

export type DiaSemana = 'lunes' | 'martes' | 'miercoles' | 'jueves' | 'viernes' | 'sabado';

// Modelo de Horario de Clase (para estudiantes)
export interface HorarioClase {
  diaSemana: DiaSemana;
  horaInicio: string;
  horaFin: string;
  asignatura: string;
  aula: string;
}

// Modelo de Asignatura
export interface Asignatura {
  id: string;
  codigo: string;
  nombre: string;
  carrera: string;
  semestre: number;
  docenteIds: string[];
}

// Modelo de Espacio Físico
export interface EspacioFisico {
  id: string;
  codigo: string;
  nombre: string;
  tipo: TipoEspacio;
  capacidad: number;
  ubicacion: string;
  edificio?: string;
  disponible: boolean;
  equipamiento?: string[];
  recursos?: string[];
}

export type TipoEspacio = 'aula' | 'laboratorio' | 'sala_reuniones' | 'biblioteca' | 'auditorio';

// Modelo de Reserva de Espacio
export interface ReservaEspacio {
  id: string;
  espacioId: string;
  espacioNombre: string;
  solicitudId: string;
  docenteNombre: string;
  fecha: Date;
  horaInicio: string;
  horaFin: string;
  estado: EstadoReserva;
  motivoRechazo?: string;
  fechaConfirmacion?: Date;
}

export type EstadoReserva = 'pendiente' | 'confirmada' | 'rechazada' | 'cancelada';

// Modelo de Bloque Horario Institucional
export interface BloqueHorario {
  id: string;
  numero: number;
  horaInicio: string;
  horaFin: string;
  descripcion: string;
}

// Constantes de bloques horarios institucionales
export const BLOQUES_HORARIOS: BloqueHorario[] = [
  { id: '1', numero: 1, horaInicio: '07:00', horaFin: '08:00', descripcion: 'Primer Bloque' },
  { id: '2', numero: 2, horaInicio: '08:00', horaFin: '09:00', descripcion: 'Segundo Bloque' },
  { id: '3', numero: 3, horaInicio: '09:00', horaFin: '10:00', descripcion: 'Tercer Bloque' },
  { id: '4', numero: 4, horaInicio: '10:00', horaFin: '11:00', descripcion: 'Cuarto Bloque' },
  { id: '5', numero: 5, horaInicio: '11:00', horaFin: '12:00', descripcion: 'Quinto Bloque' },
  { id: '6', numero: 6, horaInicio: '12:00', horaFin: '13:00', descripcion: 'Sexto Bloque' },
  { id: '7', numero: 7, horaInicio: '14:00', horaFin: '15:00', descripcion: 'Séptimo Bloque' },
  { id: '8', numero: 8, horaInicio: '15:00', horaFin: '16:00', descripcion: 'Octavo Bloque' },
  { id: '9', numero: 9, horaInicio: '16:00', horaFin: '17:00', descripcion: 'Noveno Bloque' },
  { id: '10', numero: 10, horaInicio: '17:00', horaFin: '18:00', descripcion: 'Décimo Bloque' },
];

export const DIAS_SEMANA: { valor: DiaSemana; etiqueta: string }[] = [
  { valor: 'lunes', etiqueta: 'Lunes' },
  { valor: 'martes', etiqueta: 'Martes' },
  { valor: 'miercoles', etiqueta: 'Miércoles' },
  { valor: 'jueves', etiqueta: 'Jueves' },
  { valor: 'viernes', etiqueta: 'Viernes' },
  { valor: 'sabado', etiqueta: 'Sábado' },
];
