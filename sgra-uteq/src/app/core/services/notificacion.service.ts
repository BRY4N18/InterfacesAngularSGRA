import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

export interface Notificacion {
  id: string;
  tipo: 'info' | 'success' | 'warning' | 'error';
  titulo: string;
  mensaje: string;
  fecha: Date;
  leida: boolean;
  usuarioId: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificacionService {
  private notificaciones: Notificacion[] = [];

  constructor(private snackBar: MatSnackBar) {}

  // Alias cortos para uso en componentes
  exito(mensaje: string, duracion: number = 3000): void {
    this.mostrarExito(mensaje, duracion);
  }

  error(mensaje: string, duracion: number = 5000): void {
    this.mostrarError(mensaje, duracion);
  }

  advertencia(mensaje: string, duracion: number = 4000): void {
    this.mostrarAdvertencia(mensaje, duracion);
  }

  info(mensaje: string, duracion: number = 3000): void {
    this.mostrarInfo(mensaje, duracion);
  }

  /**
   * RF25 - Mostrar notificación tipo toast (RU03 - Feedback inmediato)
   */
  mostrarExito(mensaje: string, duracion: number = 3000): void {
    this.snackBar.open(mensaje, 'Cerrar', {
      duration: duracion,
      panelClass: ['snackbar-success'],
      horizontalPosition: 'end',
      verticalPosition: 'top'
    });
  }

  mostrarError(mensaje: string, duracion: number = 5000): void {
    this.snackBar.open(mensaje, 'Cerrar', {
      duration: duracion,
      panelClass: ['snackbar-error'],
      horizontalPosition: 'end',
      verticalPosition: 'top'
    });
  }

  mostrarAdvertencia(mensaje: string, duracion: number = 4000): void {
    this.snackBar.open(mensaje, 'Cerrar', {
      duration: duracion,
      panelClass: ['snackbar-warning'],
      horizontalPosition: 'end',
      verticalPosition: 'top'
    });
  }

  mostrarInfo(mensaje: string, duracion: number = 3000): void {
    this.snackBar.open(mensaje, 'Cerrar', {
      duration: duracion,
      panelClass: ['snackbar-info'],
      horizontalPosition: 'end',
      verticalPosition: 'top'
    });
  }

  /**
   * RF25 - Crear notificación persistente
   */
  crearNotificacion(
    usuarioId: string, 
    tipo: Notificacion['tipo'], 
    titulo: string, 
    mensaje: string
  ): Notificacion {
    const notificacion: Notificacion = {
      id: 'not-' + Date.now(),
      tipo,
      titulo,
      mensaje,
      fecha: new Date(),
      leida: false,
      usuarioId
    };

    this.notificaciones.push(notificacion);
    return notificacion;
  }

  /**
   * Obtener notificaciones de un usuario
   */
  getNotificaciones(usuarioId: string): Notificacion[] {
    return this.notificaciones
      .filter(n => n.usuarioId === usuarioId)
      .sort((a, b) => b.fecha.getTime() - a.fecha.getTime());
  }

  /**
   * Obtener cantidad de notificaciones no leídas
   */
  getNoLeidas(usuarioId: string): number {
    return this.notificaciones.filter(n => n.usuarioId === usuarioId && !n.leida).length;
  }

  /**
   * Marcar notificación como leída
   */
  marcarComoLeida(notificacionId: string): void {
    const notif = this.notificaciones.find(n => n.id === notificacionId);
    if (notif) {
      notif.leida = true;
    }
  }

  /**
   * Marcar todas como leídas
   */
  marcarTodasComoLeidas(usuarioId: string): void {
    this.notificaciones
      .filter(n => n.usuarioId === usuarioId)
      .forEach(n => n.leida = true);
  }

  /**
   * RF25 - Notificaciones específicas del sistema
   */
  notificarNuevaSolicitud(docenteId: string, estudianteNombre: string, asignatura: string): void {
    this.crearNotificacion(
      docenteId,
      'info',
      'Nueva solicitud de refuerzo',
      `${estudianteNombre} ha solicitado una sesión de refuerzo para ${asignatura}`
    );
  }

  notificarSolicitudAceptada(estudianteId: string, docenteNombre: string, fecha: string): void {
    this.crearNotificacion(
      estudianteId,
      'success',
      'Solicitud aceptada',
      `El docente ${docenteNombre} ha aceptado tu solicitud para el ${fecha}`
    );
  }

  notificarSolicitudRechazada(estudianteId: string, docenteNombre: string, motivo: string): void {
    this.crearNotificacion(
      estudianteId,
      'warning',
      'Solicitud rechazada',
      `El docente ${docenteNombre} ha rechazado tu solicitud. Motivo: ${motivo}`
    );
  }

  notificarReprogramacion(usuarioId: string, nuevaFecha: string): void {
    this.crearNotificacion(
      usuarioId,
      'info',
      'Sesión reprogramada',
      `Tu sesión de refuerzo ha sido reprogramada para el ${nuevaFecha}`
    );
  }

  notificarReservaConfirmada(docenteId: string, espacio: string, fecha: string): void {
    this.crearNotificacion(
      docenteId,
      'success',
      'Espacio confirmado',
      `Se ha confirmado la reserva del ${espacio} para el ${fecha}`
    );
  }

  notificarReservaRechazada(docenteId: string, espacio: string, motivo: string): void {
    this.crearNotificacion(
      docenteId,
      'error',
      'Reserva de espacio rechazada',
      `La reserva del ${espacio} fue rechazada. Motivo: ${motivo}`
    );
  }

  notificarInvitacionGrupal(estudianteId: string, docenteNombre: string, tema: string, fecha: string): void {
    this.crearNotificacion(
      estudianteId,
      'info',
      'Invitación a sesión grupal',
      `${docenteNombre} te ha invitado a una sesión grupal sobre "${tema}" el ${fecha}`
    );
  }

  notificarRecordatorioSesion(usuarioId: string, asignatura: string, fecha: string, hora: string): void {
    this.crearNotificacion(
      usuarioId,
      'info',
      'Recordatorio de sesión',
      `Tienes una sesión de ${asignatura} programada para el ${fecha} a las ${hora}`
    );
  }
}
