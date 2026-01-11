import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../../core/services/auth.service';
import { NotificacionService } from '../../../core/services/notificacion.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="login-container">
      <div class="login-card fade-in">
        <div class="logo-section">
          <div class="logo">
            <mat-icon class="logo-icon">school</mat-icon>
          </div>
          <h1>SGRA</h1>
          <p>Sistema de Gestión de Refuerzo Académico</p>
          <span class="university">Universidad Técnica Estatal de Quevedo</span>
        </div>

        <form [formGroup]="loginForm" (ngSubmit)="onLogin()">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Correo institucional</mat-label>
            <input matInput type="email" formControlName="email" placeholder="usuario@uteq.edu.ec">
            <mat-icon matPrefix>email</mat-icon>
            @if (loginForm.get('email')?.hasError('required') && loginForm.get('email')?.touched) {
              <mat-error>El correo es requerido</mat-error>
            }
            @if (loginForm.get('email')?.hasError('email') && loginForm.get('email')?.touched) {
              <mat-error>Ingrese un correo válido</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Contraseña</mat-label>
            <input matInput [type]="hidePassword ? 'password' : 'text'" formControlName="password">
            <mat-icon matPrefix>lock</mat-icon>
            <button mat-icon-button matSuffix type="button" (click)="hidePassword = !hidePassword">
              <mat-icon>{{ hidePassword ? 'visibility_off' : 'visibility' }}</mat-icon>
            </button>
            @if (loginForm.get('password')?.hasError('required') && loginForm.get('password')?.touched) {
              <mat-error>La contraseña es requerida</mat-error>
            }
          </mat-form-field>

          <button 
            mat-raised-button 
            color="primary" 
            type="submit" 
            class="login-button"
            [disabled]="loading || loginForm.invalid">
            @if (loading) {
              <mat-spinner diameter="20"></mat-spinner>
            } @else {
              Iniciar Sesión
            }
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .login-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #006633 0%, #004d26 50%, #003319 100%);
      padding: 20px;
    }

    .login-card {
      background: white;
      border-radius: 16px;
      padding: 40px;
      width: 100%;
      max-width: 420px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    }

    .logo-section {
      text-align: center;
      margin-bottom: 32px;
    }

    .logo {
      width: 80px;
      height: 80px;
      background: linear-gradient(135deg, #006633, #C9A227);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 16px;
      border: 3px solid #C9A227;
    }

    .logo-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
      color: white;
    }

    .logo-section h1 {
      font-size: 28px;
      font-weight: 700;
      color: #006633;
      margin: 0;
    }

    .logo-section p {
      color: #6c757d;
      margin: 8px 0 4px;
      font-size: 14px;
    }

    .university {
      font-size: 12px;
      color: #C9A227;
      font-weight: 600;
    }

    .full-width {
      width: 100%;
    }

    mat-form-field {
      margin-bottom: 8px;
    }

    .login-button {
      width: 100%;
      height: 48px;
      font-size: 16px;
      margin-top: 16px;
    }

    .demo-info {
      margin-top: 24px;
      padding: 16px;
      background: #f5f6fa;
      border-radius: 8px;
      font-size: 13px;
    }

    .demo-info p {
      margin: 0 0 8px;
    }

    .demo-info ul {
      margin: 0;
      padding-left: 20px;
    }

    .demo-info li {
      margin: 4px 0;
    }

    .demo-info code {
      background: #e8e8e8;
      padding: 2px 6px;
      border-radius: 4px;
      font-family: monospace;
    }

    mat-spinner {
      display: inline-block;
    }
  `]
})
export class LoginComponent {
  loginForm: FormGroup;
  hidePassword = true;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private notificacionService: NotificacionService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  async onLogin(): Promise<void> {
    if (this.loginForm.invalid) return;

    this.loading = true;
    const { email, password } = this.loginForm.value;

    try {
      const result = await this.authService.login(email, password);
      
      if (result.success) {
        this.notificacionService.mostrarExito('¡Bienvenido al SGRA!');
        const role = this.authService.userRole();
        this.router.navigate([`/${role}`]);
      } else {
        this.notificacionService.mostrarError(result.message);
      }
    } catch (error) {
      this.notificacionService.mostrarError('Error al iniciar sesión');
    } finally {
      this.loading = false;
    }
  }
}
