import { Injectable } from '@angular/core';
import { SolicitudRefuerzo, SesionRealizada } from '../models';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

export interface FiltrosReporte {
  fechaDesde?: Date;
  fechaHasta?: Date;
  docenteId?: string;
  estudianteId?: string;
  asignaturaId?: string;
  carrera?: string;
  estado?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReporteService {

  constructor() {}

  /**
   * RF18/RF19/RF23 - Generar reporte en PDF
   */
  generarReportePDF(
    titulo: string,
    datos: SolicitudRefuerzo[],
    filtros: FiltrosReporte
  ): void {
    const doc = new jsPDF();
    
    // Encabezado
    doc.setFontSize(18);
    doc.setTextColor(26, 82, 118);
    doc.text('SGRA - UTEQ', 105, 15, { align: 'center' });
    
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text(titulo, 105, 25, { align: 'center' });
    
    doc.setFontSize(10);
    doc.text(`Generado: ${new Date().toLocaleDateString('es-EC')}`, 105, 32, { align: 'center' });

    // Filtros aplicados
    let yPos = 40;
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    
    if (filtros.fechaDesde || filtros.fechaHasta) {
      const desde = filtros.fechaDesde ? new Date(filtros.fechaDesde).toLocaleDateString('es-EC') : 'Inicio';
      const hasta = filtros.fechaHasta ? new Date(filtros.fechaHasta).toLocaleDateString('es-EC') : 'Actual';
      doc.text(`Período: ${desde} - ${hasta}`, 14, yPos);
      yPos += 5;
    }

    // Tabla de datos
    const columns = [
      { header: 'Fecha', dataKey: 'fecha' },
      { header: 'Estudiante', dataKey: 'estudiante' },
      { header: 'Asignatura', dataKey: 'asignatura' },
      { header: 'Tema', dataKey: 'tema' },
      { header: 'Tipo', dataKey: 'tipo' },
      { header: 'Modalidad', dataKey: 'modalidad' },
      { header: 'Estado', dataKey: 'estado' }
    ];

    const rows = datos.map(s => ({
      fecha: new Date(s.fechaSolicitada).toLocaleDateString('es-EC'),
      estudiante: s.estudianteNombre,
      asignatura: s.asignaturaNombre,
      tema: s.tema.substring(0, 30) + (s.tema.length > 30 ? '...' : ''),
      tipo: s.tipo === 'individual' ? 'Individual' : 'Grupal',
      modalidad: s.modalidad === 'presencial' ? 'Presencial' : 'Virtual',
      estado: this.formatearEstado(s.estado)
    }));

    autoTable(doc, {
      startY: yPos + 5,
      head: [columns.map(c => c.header)],
      body: rows.map(r => Object.values(r)),
      theme: 'striped',
      headStyles: {
        fillColor: [26, 82, 118],
        textColor: 255,
        fontSize: 9
      },
      bodyStyles: {
        fontSize: 8
      },
      alternateRowStyles: {
        fillColor: [245, 246, 250]
      }
    });

    // Resumen
    const finalY = (doc as any).lastAutoTable.finalY + 10;
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.text('Resumen:', 14, finalY);
    doc.setFontSize(9);
    doc.text(`Total de solicitudes: ${datos.length}`, 14, finalY + 6);
    doc.text(`Realizadas: ${datos.filter(d => d.estado === 'realizada').length}`, 14, finalY + 12);
    doc.text(`Pendientes: ${datos.filter(d => d.estado === 'pendiente').length}`, 14, finalY + 18);

    // Pie de página
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(
        `Página ${i} de ${pageCount} - Sistema de Gestión de Refuerzo Académico UTEQ`,
        105,
        doc.internal.pageSize.height - 10,
        { align: 'center' }
      );
    }

    // Descargar
    doc.save(`reporte_sgra_${new Date().toISOString().split('T')[0]}.pdf`);
  }

  /**
   * RF18/RF19/RF23 - Generar reporte en Excel
   */
  generarReporteExcel(
    titulo: string,
    datos: SolicitudRefuerzo[],
    filtros: FiltrosReporte
  ): void {
    // Preparar datos
    const datosExcel = datos.map(s => ({
      'Fecha Solicitud': new Date(s.fechaSolicitada).toLocaleDateString('es-EC'),
      'Hora': s.horaInicio + ' - ' + s.horaFin,
      'Estudiante': s.estudianteNombre,
      'Docente': s.docenteNombre,
      'Asignatura': s.asignaturaNombre,
      'Tema': s.tema,
      'Motivo': s.motivo || '-',
      'Tipo': s.tipo === 'individual' ? 'Individual' : 'Grupal',
      'Modalidad': s.modalidad === 'presencial' ? 'Presencial' : 'Virtual',
      'Estado': this.formatearEstado(s.estado),
      'Espacio': s.espacioNombre || '-',
      'Duración (bloques)': s.duracionBloques || '-',
      'Fecha Creación': new Date(s.fechaCreacion).toLocaleDateString('es-EC')
    }));

    // Crear libro de Excel
    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(datosExcel);
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Solicitudes');

    // Hoja de resumen
    const resumen = [
      ['REPORTE - ' + titulo],
      ['Generado: ' + new Date().toLocaleDateString('es-EC')],
      [''],
      ['RESUMEN'],
      ['Total de solicitudes', datos.length],
      ['Realizadas', datos.filter(d => d.estado === 'realizada').length],
      ['Aceptadas', datos.filter(d => d.estado === 'aceptada').length],
      ['Pendientes', datos.filter(d => d.estado === 'pendiente').length],
      ['Rechazadas', datos.filter(d => d.estado === 'rechazada').length],
      ['Canceladas', datos.filter(d => d.estado === 'cancelada').length],
      [''],
      ['POR TIPO'],
      ['Individuales', datos.filter(d => d.tipo === 'individual').length],
      ['Grupales', datos.filter(d => d.tipo === 'grupal').length],
      [''],
      ['POR MODALIDAD'],
      ['Presenciales', datos.filter(d => d.modalidad === 'presencial').length],
      ['Virtuales', datos.filter(d => d.modalidad === 'virtual').length]
    ];

    const wsResumen: XLSX.WorkSheet = XLSX.utils.aoa_to_sheet(resumen);
    XLSX.utils.book_append_sheet(wb, wsResumen, 'Resumen');

    // Generar archivo
    const excelBuffer: any = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, `reporte_sgra_${new Date().toISOString().split('T')[0]}.xlsx`);
  }

  /**
   * RF19 - Reporte de ocupación de espacios
   */
  generarReporteOcupacionPDF(
    espacios: { nombre: string; ocupacion: number; reservas: number }[]
  ): void {
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.setTextColor(26, 82, 118);
    doc.text('SGRA - UTEQ', 105, 15, { align: 'center' });
    
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text('Reporte de Ocupación de Espacios', 105, 25, { align: 'center' });
    
    doc.setFontSize(10);
    doc.text(`Generado: ${new Date().toLocaleDateString('es-EC')}`, 105, 32, { align: 'center' });

    const columns = ['Espacio', 'Reservas del Período', 'Ocupación (%)'];
    const rows = espacios.map(e => [e.nombre, e.reservas.toString(), e.ocupacion + '%']);

    autoTable(doc, {
      startY: 45,
      head: [columns],
      body: rows,
      theme: 'striped',
      headStyles: {
        fillColor: [26, 82, 118],
        textColor: 255
      }
    });

    doc.save(`reporte_ocupacion_${new Date().toISOString().split('T')[0]}.pdf`);
  }

  /**
   * Reporte general del sistema
   */
  generarReporteGeneral(): void {
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.setTextColor(26, 82, 118);
    doc.text('SGRA - UTEQ', 105, 15, { align: 'center' });
    
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text('Reporte General del Sistema', 105, 25, { align: 'center' });
    
    doc.setFontSize(10);
    doc.text(`Generado: ${new Date().toLocaleDateString('es-EC')}`, 105, 32, { align: 'center' });
    
    doc.save(`reporte_general_${new Date().toISOString().split('T')[0]}.pdf`);
  }

  /**
   * Reporte por docente
   */
  generarReportePorDocente(filtros: { docenteId?: string; fechaDesde?: Date; fechaHasta?: Date }): void {
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.setTextColor(26, 82, 118);
    doc.text('SGRA - UTEQ', 105, 15, { align: 'center' });
    
    doc.setFontSize(14);
    doc.text('Reporte por Docente', 105, 25, { align: 'center' });
    
    doc.save(`reporte_docente_${new Date().toISOString().split('T')[0]}.pdf`);
  }

  /**
   * Reporte por asignatura
   */
  generarReportePorAsignatura(filtros: { asignaturaId?: string; fechaDesde?: Date; fechaHasta?: Date }): void {
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.setTextColor(26, 82, 118);
    doc.text('SGRA - UTEQ', 105, 15, { align: 'center' });
    
    doc.setFontSize(14);
    doc.text('Reporte por Asignatura', 105, 25, { align: 'center' });
    
    doc.save(`reporte_asignatura_${new Date().toISOString().split('T')[0]}.pdf`);
  }

  /**
   * Reporte de asistencia
   */
  generarReporteAsistencia(): void {
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.setTextColor(26, 82, 118);
    doc.text('SGRA - UTEQ', 105, 15, { align: 'center' });
    
    doc.setFontSize(14);
    doc.text('Reporte de Asistencia', 105, 25, { align: 'center' });
    
    doc.save(`reporte_asistencia_${new Date().toISOString().split('T')[0]}.pdf`);
  }

  /**
   * Exportar a Excel genérico
   */
  exportarExcel(datos: any[], nombreArchivo: string): void {
    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(datos);
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Datos');
    
    const excelBuffer: any = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, `${nombreArchivo}_${new Date().toISOString().split('T')[0]}.xlsx`);
  }

  private formatearEstado(estado: string): string {
    const estados: { [key: string]: string } = {
      'pendiente': 'Pendiente',
      'aceptada': 'Aceptada',
      'rechazada': 'Rechazada',
      'cancelada': 'Cancelada',
      'realizada': 'Realizada',
      'reprogramada': 'Reprogramada',
      'espera_espacio': 'En espera de espacio'
    };
    return estados[estado] || estado;
  }
}
