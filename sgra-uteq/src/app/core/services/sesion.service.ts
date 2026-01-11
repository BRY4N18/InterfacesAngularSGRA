import { Injectable } from '@angular/core';
import { SesionRealizada, AsistenteSesion, ArchivoAdjunto } from '../models';

@Injectable({
  providedIn: 'root'
})
export class SesionService {
  private sesiones: SesionRealizada[] = [];

  constructor() {}

  /**
   * RF16 - Registrar sesión realizada
   */
  registrarSesion(sesion: Partial<SesionRealizada>): Promise<SesionRealizada> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const nuevaSesion: SesionRealizada = {
          id: this.generateId(),
          solicitudId: sesion.solicitudId!,
          docenteId: sesion.docenteId!,
          fecha: sesion.fecha!,
          horaInicio: sesion.horaInicio!,
          horaFin: sesion.horaFin!,
          duracionMinutos: sesion.duracionMinutos!,
          asistenciaAbierta: false,
          asistentes: [],
          observaciones: sesion.observaciones || '',
          temasAbordados: sesion.temasAbordados || [],
          resultados: sesion.resultados,
          recomendaciones: sesion.recomendaciones,
          archivosAdjuntos: sesion.archivosAdjuntos
        };

        this.sesiones.push(nuevaSesion);
        resolve(nuevaSesion);
      }, 500);
    });
  }

  /**
   * RF16 - Abrir registro de asistencia
   */
  abrirAsistencia(sesionId: string): Promise<boolean> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const sesion = this.sesiones.find(s => s.id === sesionId);
        if (!sesion) {
          reject(new Error('Sesión no encontrada'));
          return;
        }

        sesion.asistenciaAbierta = true;
        sesion.fechaAperturaAsistencia = new Date();
        resolve(true);
      }, 300);
    });
  }

  /**
   * RF16 - Cerrar registro de asistencia
   */
  cerrarAsistencia(sesionId: string): Promise<boolean> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const sesion = this.sesiones.find(s => s.id === sesionId);
        if (!sesion) {
          reject(new Error('Sesión no encontrada'));
          return;
        }

        sesion.asistenciaAbierta = false;
        sesion.fechaCierreAsistencia = new Date();
        resolve(true);
      }, 300);
    });
  }

  /**
   * RF17 - Registrar asistencia de estudiante
   */
  registrarAsistencia(
    sesionId: string,
    estudianteId: string,
    estudianteNombre: string,
    matricula: string
  ): Promise<boolean> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const sesion = this.sesiones.find(s => s.id === sesionId);
        if (!sesion) {
          reject(new Error('Sesión no encontrada'));
          return;
        }

        if (!sesion.asistenciaAbierta) {
          reject(new Error('El registro de asistencia no está abierto'));
          return;
        }

        // Verificar si ya registró asistencia
        if (sesion.asistentes.some(a => a.estudianteId === estudianteId)) {
          reject(new Error('Ya has registrado tu asistencia'));
          return;
        }

        const asistente: AsistenteSesion = {
          estudianteId,
          estudianteNombre,
          matricula,
          horaRegistro: new Date(),
          validadoPorDocente: false
        };

        sesion.asistentes.push(asistente);
        resolve(true);
      }, 300);
    });
  }

  /**
   * RF17 - Validar asistencia por docente
   */
  validarAsistencia(sesionId: string, estudianteId: string, validado: boolean): Promise<boolean> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const sesion = this.sesiones.find(s => s.id === sesionId);
        if (!sesion) {
          reject(new Error('Sesión no encontrada'));
          return;
        }

        const asistente = sesion.asistentes.find(a => a.estudianteId === estudianteId);
        if (!asistente) {
          reject(new Error('Asistente no encontrado'));
          return;
        }

        asistente.validadoPorDocente = validado;
        resolve(true);
      }, 300);
    });
  }

  /**
   * Obtener sesión por ID
   */
  getSesionById(id: string): SesionRealizada | undefined {
    return this.sesiones.find(s => s.id === id);
  }

  /**
   * Obtener sesión por solicitud
   */
  getSesionPorSolicitud(solicitudId: string): SesionRealizada | undefined {
    return this.sesiones.find(s => s.solicitudId === solicitudId);
  }

  /**
   * Obtener sesiones por docente
   */
  getSesionesPorDocente(docenteId: string): SesionRealizada[] {
    return this.sesiones.filter(s => s.docenteId === docenteId);
  }

  /**
   * Actualizar observaciones de sesión
   */
  actualizarSesion(sesionId: string, datos: Partial<SesionRealizada>): Promise<boolean> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const index = this.sesiones.findIndex(s => s.id === sesionId);
        if (index === -1) {
          reject(new Error('Sesión no encontrada'));
          return;
        }

        this.sesiones[index] = { ...this.sesiones[index], ...datos };
        resolve(true);
      }, 300);
    });
  }

  /**
   * Verificar si la asistencia está abierta
   */
  isAsistenciaAbierta(solicitudId: string): boolean {
    const sesion = this.sesiones.find(s => s.solicitudId === solicitudId);
    return sesion?.asistenciaAbierta || false;
  }

  private generateId(): string {
    return 'ses-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  }
}
