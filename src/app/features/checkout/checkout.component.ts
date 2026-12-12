import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { InputComponent } from '../../shared/components/input/input.component';
import { CartService } from '../../shared/components/card/servies/cart.service';
import { PaymentService, PaymentIntent, PaymentMethod } from '../../core/services/payments/payment.service';
import { PaymentRecordService } from '../../core/services/payments/payment-record.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, InputComponent, RouterLink],
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.css'],
})
export class CheckoutComponent implements OnInit {

  step = 1;
  id: string | null = null;

  checkOutForm!: FormGroup;
  cardForm!: FormGroup;

  method: PaymentMethod = 'card';
  isSubmitting = false;
  submitError = '';
  failureMessage = '';

  readonly payment = inject(PaymentService);
  readonly records = inject(PaymentRecordService);

  private readonly fb = inject(FormBuilder);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly cartService = inject(CartService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    this.initForms();
    this.id = this.activatedRoute.snapshot.paramMap.get('id');
    if (!this.id) {
      this.submitError = 'This checkout link is missing a cart. Go back to the cart and try again.';
    }
  }

  initForms(): void {
    this.checkOutForm = this.fb.group({
      shippingAddress: this.fb.group({
        details: ['', [Validators.required, Validators.minLength(6)]],
        phone: ['', [Validators.required, Validators.pattern(/^01[0-9]{9}$/)]],
        city: ['', [Validators.required, Validators.minLength(2)]],
      }),
    });

    this.cardForm = this.fb.group({
      holder: ['', [Validators.required, Validators.minLength(3)]],
      number: [this.payment.testCards.success, [Validators.required, Validators.minLength(15)]],
      expiry: ['12/29', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/)]],
      cvv: ['123', [Validators.required, Validators.pattern(/^\d{3,4}$/)]],
    });
  }

  get address() { return this.checkOutForm.get('shippingAddress') as FormGroup; }

  goToPayment(): void {
    this.address.markAllAsTouched();
    if (this.address.invalid) return;
    this.step = 2;
  }

  goToReview(): void {
    if (this.method === 'card') {
      this.cardForm.markAllAsTouched();
      if (this.cardForm.invalid) return;
    }
    this.step = 3;
  }

  placeOrder(): void {
    if (!this.id || this.isSubmitting) return;
    this.submitError = '';
    this.failureMessage = '';

    if (this.method === 'cash') {
      this.createOrder('cash');
      return;
    }

    this.isSubmitting = true;
    let intent: PaymentIntent | null = null;

    this.payment.createIntent(0).subscribe((created) => {
      intent = created;
      this.payment.confirm(created, this.cardForm.value).subscribe((outcome) => {
        if (outcome.status === 'failed') {
          this.isSubmitting = false;
          this.failureMessage = outcome.message || 'The payment was declined.';
          return;
        }
        this.createOrder('card', outcome.reference);
      });
    });
  }

  private createOrder(method: PaymentMethod, reference?: string): void {
    if (!this.id) return;
    this.isSubmitting = true;

    this.cartService.createCashOrder(this.id, this.checkOutForm.value).subscribe({
      next: (res: any) => {
        this.isSubmitting = false;
        const orderId = res?.data?._id || res?.data?.id || 'order';
        this.records.save({
          orderId,
          status: method === 'cash' ? 'pending_cod' : 'paid',
          method,
          reference,
          mode: this.payment.mode,
          at: new Date().toISOString(),
        });
        this.router.navigate(['/order-confirmation', orderId]);
      },
      error: (err: any) => {
        this.isSubmitting = false;
        this.submitError = err?.error?.message || 'We could not create the order. Please try again.';
      },
    });
  }
}
