import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css'],
  standalone: false
})
export class RegisterComponent {
  username = '';
  email = '';
  password = '';
  confirmPassword = '';
  errorMessage = '';
  successMessage = '';
  submitting = false;
  
  // Nuevas propiedades para validación visual
  passwordsMatch = false;
  passwordStrengthClass = '';
  passwordMatchClass = '';

  constructor(private authService: AuthService, private router: Router) {}

  // Validar fortaleza de contraseña
  checkPasswordStrength(): void {
    if (!this.password) {
      this.passwordStrengthClass = '';
      return;
    }

    const strongRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])(?=.{8,})/;
    const mediumRegex = /^(((?=.*[a-z])(?=.*[A-Z]))|((?=.*[a-z])(?=.*[0-9]))|((?=.*[A-Z])(?=.*[0-9])))(?=.{6,})/;

    if (strongRegex.test(this.password)) {
      this.passwordStrengthClass = 'strength-strong';
    } else if (mediumRegex.test(this.password)) {
      this.passwordStrengthClass = 'strength-medium';
    } else {
      this.passwordStrengthClass = 'strength-weak';
    }
  }

  // Verificar coincidencia de contraseñas
  checkPasswordMatch(): void {
    this.passwordsMatch = this.password === this.confirmPassword && this.password.length > 0;
    this.passwordMatchClass = this.passwordsMatch ? 'valid' : 'invalid';
  }

  // Verificar validez del formulario
  isFormValid(): boolean {
    return this.username.trim().length > 0 &&
           this.email.trim().length > 0 &&
           this.password.length >= 6 &&
           this.passwordsMatch;
  }

  // Métodos para manejar cambios en los campos
  onUsernameChange(value: string): void {
    this.username = value;
    this.checkFormValidity();
  }

  onEmailChange(value: string): void {
    this.email = value;
    this.checkFormValidity();
  }

  onPasswordChange(value: string): void {
    this.password = value;
    this.checkPasswordStrength();
    this.checkPasswordMatch();
    this.checkFormValidity();
  }

  onConfirmPasswordChange(value: string): void {
    this.confirmPassword = value;
    this.checkPasswordMatch();
    this.checkFormValidity();
  }

  // Verificar validez del formulario en tiempo real
  checkFormValidity(): void {
    // Solo para compatibilidad con eventos input existentes
  }

  onSubmit(): void {
    if (this.submitting) return;
    
    this.errorMessage = '';
    this.successMessage = '';

    const username = this.username.trim();
    const email = this.email.trim();

    if (!this.isFormValid()) {
      this.errorMessage = 'Completa todos los campos correctamente';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Las contraseñas no coinciden';
      return;
    }

    this.submitting = true;

    const registered = this.authService.register({
      username,
      email,
      password: this.password
    });

    if (registered) {
      this.successMessage = '¡Cuenta creada exitosamente! Redirigiendo...';
      
      // Limpiar formulario
      this.username = '';
      this.email = '';
      this.password = '';
      this.confirmPassword = '';
      this.passwordStrengthClass = '';
      this.passwordsMatch = false;
      
      setTimeout(() => {
        this.submitting = false;
        this.router.navigate(['/login']);
      }, 1500);
    } else {
      this.errorMessage = 'El usuario o email ya existe';
      this.submitting = false;
    }
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }
}