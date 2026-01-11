import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { Usuario, RolUsuario, Estudiante, Docente, CanalNotificacion, FrecuenciaRecordatorio } from '../models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUser = signal<Usuario | null>(null);
  
  // Señales computadas
  isAuthenticated = computed(() => this.currentUser() !== null);
  userRole = computed(() => this.currentUser()?.rol);
  userName = computed(() => {
    const user = this.currentUser();
    return user ? `${user.nombres} ${user.apellidos}` : '';
  });
  
  // Alias para acceso directo al usuario actual
  usuario = computed(() => this.currentUser());

  constructor(private router: Router) {
    // Recuperar usuario de localStorage si existe
    const savedUser = localStorage.getItem('sgra_user');
    if (savedUser) {
      this.currentUser.set(JSON.parse(savedUser));
    }
  }

  /**
   * Simula el login (en producción conectar con backend)
   */
  login(email: string, password: string): Promise<{ success: boolean; message: string }> {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Simulación de usuarios para demostración
        const usuarios = this.getUsuariosDemo();
        const usuario = usuarios.find(u => u.email === email);
        
        if (usuario && password === 'demo123') {
          this.currentUser.set(usuario);
          localStorage.setItem('sgra_user', JSON.stringify(usuario));
          resolve({ success: true, message: 'Inicio de sesión exitoso' });
        } else {
          resolve({ success: false, message: 'Credenciales incorrectas' });
        }
      }, 800);
    });
  }

  /**
   * Cierra sesión
   */
  logout(): void {
    this.currentUser.set(null);
    localStorage.removeItem('sgra_user');
    this.router.navigate(['/login']);
  }

  /**
   * Obtiene el usuario actual
   */
  getUser(): Usuario | null {
    return this.currentUser();
  }

  /**
   * Obtiene el usuario como Estudiante
   */
  getEstudiante(): Estudiante | null {
    const user = this.currentUser();
    return user?.rol === 'estudiante' ? user as Estudiante : null;
  }

  /**
   * Obtiene el usuario como Docente
   */
  getDocente(): Docente | null {
    const user = this.currentUser();
    return user?.rol === 'docente' ? user as Docente : null;
  }

  /**
   * Verifica si tiene el rol especificado
   */
  hasRole(role: RolUsuario): boolean {
    return this.currentUser()?.rol === role;
  }

  /**
   * Actualiza preferencias del usuario (RF06, RF07)
   */
  updatePreferences(
    canal: CanalNotificacion, 
    frecuencia: FrecuenciaRecordatorio
  ): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const user = this.currentUser();
        if (user) {
          user.preferenciaNotificacion = canal;
          user.frecuenciaRecordatorio = frecuencia;
          this.currentUser.set({ ...user });
          localStorage.setItem('sgra_user', JSON.stringify(user));
          resolve(true);
        } else {
          resolve(false);
        }
      }, 500);
    });
  }

  /**
   * Usuarios demo para pruebas
   */
  private getUsuariosDemo(): Usuario[] {
    return [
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
        disponibilidad: []
      } as Docente,
      {
        id: 'coord-001',
        cedula: '1122334455',
        nombres: 'Carlos Alberto',
        apellidos: 'Mendoza Vera',
        email: 'coordinacion@uteq.edu.ec',
        telefono: '0976543210',
        rol: 'coordinacion',
        activo: true,
        preferenciaNotificacion: 'email',
        frecuenciaRecordatorio: '1hora'
      } as Usuario
    ];
  }
}
