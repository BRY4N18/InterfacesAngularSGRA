import { Injectable, signal } from '@angular/core';
import { EspacioFisico, ReservaEspacio, EstadoReserva, TipoEspacio } from '../models';

@Injectable({
  providedIn: 'root'
})
export class EspacioService {
  readonly espacios = signal<EspacioFisico[]>([]);
  private reservas = signal<ReservaEspacio[]>([]);

  constructor() {
    this.cargarDatosDemo();
  }

  // ============ ESPACIOS ============
  getEspacios(): EspacioFisico[] {
    return this.espacios();
  }

  getEspacioById(id: string): EspacioFisico | undefined {
    return this.espacios().find(e => e.id === id);
  }

  getEspaciosPorTipo(tipo: TipoEspacio): EspacioFisico[] {
    return this.espacios().filter(e => e.tipo === tipo);
  }

  /**
   * Agregar un nuevo espacio
   */
  agregarEspacio(espacio: EspacioFisico): void {
    const nuevoEspacio = {
      ...espacio,
      id: espacio.id || this.generateEspacioId()
    };
    this.espacios.update(esps => [...esps, nuevoEspacio]);
  }

  /**
   * Actualizar espacio existente
   */
  actualizarEspacio(espacio: EspacioFisico): void {
    this.espacios.update(esps => 
      esps.map(e => e.id === espacio.id ? espacio : e)
    );
  }

  /**
   * Eliminar espacio
   */
  eliminarEspacio(espacioId: string): void {
    this.espacios.update(esps => esps.filter(e => e.id !== espacioId));
  }

  /**
   * Toggle disponibilidad de espacio
   */
  toggleDisponibilidad(espacioId: string): void {
    this.espacios.update(esps => 
      esps.map(e => e.id === espacioId ? { ...e, disponible: !e.disponible } : e)
    );
  }

  private generateEspacioId(): string {
    return 'esp-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  }

  /**
   * RF20 - Obtener espacios disponibles para una fecha y hora
   */
  getEspaciosDisponibles(fecha: Date, horaInicio: string, horaFin: string): EspacioFisico[] {
    const reservasActivas = this.reservas().filter(r => 
      r.estado === 'confirmada' &&
      this.mismoDia(new Date(r.fecha), fecha) &&
      this.hayConflictoHorario(r.horaInicio, r.horaFin, horaInicio, horaFin)
    );

    const espaciosOcupados = reservasActivas.map(r => r.espacioId);
    
    return this.espacios().filter(e => 
      e.disponible && !espaciosOcupados.includes(e.id)
    );
  }

  /**
   * RF20 - Actualizar disponibilidad de espacio
   */
  actualizarDisponibilidadEspacio(espacioId: string, disponible: boolean): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        this.espacios.update(esps => {
          return esps.map(e => {
            if (e.id === espacioId) {
              return { ...e, disponible };
            }
            return e;
          });
        });
        resolve(true);
      }, 500);
    });
  }

  // ============ RESERVAS ============
  getReservas(): ReservaEspacio[] {
    return this.reservas();
  }

  getReservasPendientes(): ReservaEspacio[] {
    return this.reservas().filter(r => r.estado === 'pendiente');
  }

  getReservasPorEspacio(espacioId: string): ReservaEspacio[] {
    return this.reservas().filter(r => r.espacioId === espacioId);
  }

  /**
   * RF13 - Crear solicitud de reserva de espacio
   */
  crearReserva(reserva: Partial<ReservaEspacio>): Promise<ReservaEspacio> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const nuevaReserva: ReservaEspacio = {
          id: this.generateId(),
          espacioId: reserva.espacioId!,
          espacioNombre: reserva.espacioNombre!,
          solicitudId: reserva.solicitudId!,
          docenteNombre: reserva.docenteNombre!,
          fecha: reserva.fecha!,
          horaInicio: reserva.horaInicio!,
          horaFin: reserva.horaFin!,
          estado: 'pendiente'
        };

        this.reservas.update(res => [...res, nuevaReserva]);
        resolve(nuevaReserva);
      }, 500);
    });
  }

  /**
   * RF13/RF20 - Confirmar reserva de espacio
   */
  confirmarReserva(reservaId: string): Promise<ReservaEspacio> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        this.reservas.update(res => {
          const index = res.findIndex(r => r.id === reservaId);
          if (index === -1) {
            reject(new Error('Reserva no encontrada'));
            return res;
          }

          const reserva = { ...res[index] };
          reserva.estado = 'confirmada';
          reserva.fechaConfirmacion = new Date();

          const newRes = [...res];
          newRes[index] = reserva;
          resolve(reserva);
          return newRes;
        });
      }, 500);
    });
  }

  /**
   * RF13 - Rechazar reserva de espacio
   */
  rechazarReserva(reservaId: string, motivo: string): Promise<ReservaEspacio> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        this.reservas.update(res => {
          const index = res.findIndex(r => r.id === reservaId);
          if (index === -1) {
            reject(new Error('Reserva no encontrada'));
            return res;
          }

          const reserva = { ...res[index] };
          reserva.estado = 'rechazada';
          reserva.motivoRechazo = motivo;

          const newRes = [...res];
          newRes[index] = reserva;
          resolve(reserva);
          return newRes;
        });
      }, 500);
    });
  }

  /**
   * Cancelar reserva
   */
  cancelarReserva(reservaId: string): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        this.reservas.update(res => {
          return res.map(r => {
            if (r.id === reservaId) {
              return { ...r, estado: 'cancelada' as EstadoReserva };
            }
            return r;
          });
        });
        resolve(true);
      }, 500);
    });
  }

  /**
   * RF24 - Obtener estadísticas de ocupación de espacios
   */
  getEstadisticasOcupacion(): { ocupados: number; libres: number; porcentaje: number } {
    const espacios = this.espacios();
    const hoy = new Date();
    
    const reservasHoy = this.reservas().filter(r => 
      r.estado === 'confirmada' && this.mismoDia(new Date(r.fecha), hoy)
    );

    const espaciosOcupadosHoy = new Set(reservasHoy.map(r => r.espacioId)).size;
    const totalEspacios = espacios.length;
    const espaciosLibres = totalEspacios - espaciosOcupadosHoy;

    return {
      ocupados: espaciosOcupadosHoy,
      libres: espaciosLibres,
      porcentaje: totalEspacios > 0 ? Math.round((espaciosOcupadosHoy / totalEspacios) * 100) : 0
    };
  }

  // ============ UTILIDADES ============
  private mismoDia(fecha1: Date, fecha2: Date): boolean {
    return fecha1.getFullYear() === fecha2.getFullYear() &&
           fecha1.getMonth() === fecha2.getMonth() &&
           fecha1.getDate() === fecha2.getDate();
  }

  private hayConflictoHorario(
    inicio1: string, fin1: string, 
    inicio2: string, fin2: string
  ): boolean {
    const toMinutos = (hora: string) => {
      const [h, m] = hora.split(':').map(Number);
      return h * 60 + m;
    };

    const i1 = toMinutos(inicio1);
    const f1 = toMinutos(fin1);
    const i2 = toMinutos(inicio2);
    const f2 = toMinutos(fin2);

    return !(f1 <= i2 || f2 <= i1);
  }

  private generateId(): string {
    return 'res-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  }

  private cargarDatosDemo(): void {
    this.espacios.set([
      {
        id: 'esp-001',
        codigo: 'A-101',
        nombre: 'Aula 101',
        tipo: 'aula',
        capacidad: 40,
        ubicacion: 'Edificio A, Planta 1',
        edificio: 'Edificio A',
        disponible: true,
        equipamiento: ['Proyector', 'Pizarra'],
        recursos: ['Proyector', 'Pizarra', 'Aire Acondicionado']
      },
      {
        id: 'esp-002',
        codigo: 'LAB-201',
        nombre: 'Laboratorio 201',
        tipo: 'laboratorio',
        capacidad: 25,
        ubicacion: 'Edificio B, Planta 2',
        edificio: 'Edificio B',
        disponible: true,
        equipamiento: ['Computadoras', 'Proyector', 'Pizarra Digital'],
        recursos: ['Computadoras', 'Proyector', 'Pizarra', 'WiFi', 'Aire Acondicionado']
      },
      {
        id: 'esp-003',
        codigo: 'A-102',
        nombre: 'Aula 102',
        tipo: 'aula',
        capacidad: 35,
        ubicacion: 'Edificio A, Planta 1',
        edificio: 'Edificio A',
        disponible: true,
        equipamiento: ['Proyector'],
        recursos: ['Proyector', 'Pizarra']
      },
      {
        id: 'esp-004',
        codigo: 'SR-301',
        nombre: 'Sala de Reuniones 301',
        tipo: 'sala_reuniones',
        capacidad: 15,
        ubicacion: 'Edificio C, Planta 3',
        edificio: 'Edificio C',
        disponible: true,
        equipamiento: ['TV', 'Videoconferencia'],
        recursos: ['Videoconferencia', 'Proyector', 'WiFi', 'Aire Acondicionado']
      },
      {
        id: 'esp-005',
        codigo: 'BIB-001',
        nombre: 'Sala de Estudio Biblioteca',
        tipo: 'biblioteca',
        capacidad: 20,
        ubicacion: 'Biblioteca Central',
        edificio: 'Biblioteca',
        disponible: true,
        equipamiento: ['Mesas grupales'],
        recursos: ['WiFi']
      }
    ]);

    this.reservas.set([
      {
        id: 'res-demo-001',
        espacioId: 'esp-002',
        espacioNombre: 'Laboratorio 201',
        solicitudId: 'sol-demo-004',
        docenteNombre: 'María Elena Rodríguez López',
        fecha: new Date(2026, 0, 18),
        horaInicio: '11:00',
        horaFin: '12:00',
        estado: 'pendiente'
      }
    ]);
  }
}
