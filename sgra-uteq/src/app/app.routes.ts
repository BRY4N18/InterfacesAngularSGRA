import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { RoleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  // Ruta raíz - redirige a login
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  // Login
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component')
      .then(m => m.LoginComponent),
    title: 'Iniciar Sesión - SGRA UTEQ'
  },

  // Rutas de Estudiante
  {
    path: 'estudiante',
    canActivate: [AuthGuard],
    canActivateChild: [RoleGuard],
    data: { roles: ['estudiante'] },
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/estudiante/dashboard/dashboard.component')
          .then(m => m.EstudianteDashboardComponent),
        title: 'Dashboard - Estudiante'
      },
      {
        path: 'nueva-solicitud',
        loadComponent: () => import('./features/estudiante/nueva-solicitud/nueva-solicitud.component')
          .then(m => m.NuevaSolicitudComponent),
        title: 'Nueva Solicitud - SGRA'
      },
      {
        path: 'mis-solicitudes',
        loadComponent: () => import('./features/estudiante/mis-solicitudes/mis-solicitudes.component')
          .then(m => m.MisSolicitudesComponent),
        title: 'Mis Solicitudes - SGRA'
      }
    ]
  },

  // Rutas de Docente
  {
    path: 'docente',
    canActivate: [AuthGuard],
    canActivateChild: [RoleGuard],
    data: { roles: ['docente'] },
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/docente/dashboard/dashboard.component')
          .then(m => m.DocenteDashboardComponent),
        title: 'Dashboard - Docente'
      },
      {
        path: 'solicitudes',
        loadComponent: () => import('./features/docente/solicitudes/solicitudes.component')
          .then(m => m.DocenteSolicitudesComponent),
        title: 'Gestión de Solicitudes - SGRA'
      },
      {
        path: 'disponibilidad',
        loadComponent: () => import('./features/docente/disponibilidad/disponibilidad.component')
          .then(m => m.DisponibilidadComponent),
        title: 'Mi Disponibilidad - SGRA'
      }
    ]
  },

  // Rutas de Coordinación
  {
    path: 'coordinacion',
    canActivate: [AuthGuard],
    canActivateChild: [RoleGuard],
    data: { roles: ['coordinacion'] },
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/coordinacion/dashboard/dashboard.component')
          .then(m => m.CoordinacionDashboardComponent),
        title: 'Panel de Coordinación - SGRA'
      },
      {
        path: 'espacios',
        loadComponent: () => import('./features/coordinacion/espacios/espacios.component')
          .then(m => m.GestionEspaciosComponent),
        title: 'Gestión de Espacios - SGRA'
      },
      {
        path: 'reportes',
        loadComponent: () => import('./features/coordinacion/reportes/reportes.component')
          .then(m => m.ReportesComponent),
        title: 'Reportes - SGRA'
      }
    ]
  },

  // Ruta 404
  {
    path: '**',
    redirectTo: 'login'
  }
];
