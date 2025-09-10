import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { InputComponent } from '../../../shared/components/input/input.component';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, InputComponent],
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css']
})
export class ForgotPasswordComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  isSubmitting = false;
  msgError = '';

  form: FormGroup = this.fb.group({
    email: [null, [Validators.required, Validators.email]]
  });

  submit(): void {
    if (this.form.invalid) return;
    this.msgError = '';
    this.isSubmitting = true;
    const { email } = this.form.value;
    this.authService.requestPasswordReset(email).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.router.navigate(['/verify-code'], { queryParams: { email } });
      },
      error: (err) => {
        this.isSubmitting = false;
        this.msgError = err?.error?.message || 'Failed to send reset email';
      }
    });
  }
}


