import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { InputComponent } from '../../../shared/components/input/input.component';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-verify-code',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, InputComponent],
  templateUrl: './verify-code.component.html',
  styleUrls: ['./verify-code.component.css']
})
export class VerifyCodeComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);

  email = this.route.snapshot.queryParamMap.get('email');
  isSubmitting = false;
  msgError = '';

  form: FormGroup = this.fb.group({
    resetCode: [null, [Validators.required, Validators.minLength(4)]]
  });

  submit(): void {
    if (this.form.invalid) return;
    this.msgError = '';
    this.isSubmitting = true;
    const { resetCode } = this.form.value;
    this.authService.verifyResetCode(resetCode).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.router.navigate(['/reset-password'], { queryParams: { email: this.email } });
      },
      error: (err) => {
        this.isSubmitting = false;
        this.msgError = err?.error?.message || 'Invalid or expired code';
      }
    });
  }
}


