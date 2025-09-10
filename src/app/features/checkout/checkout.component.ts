import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { InputComponent } from "../../shared/components/input/input.component";
import { CartService } from '../../shared/components/card/servies/cart.service';
import { CheckoutResponse } from '../cart/models/cart.interface';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, InputComponent],
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.css'],
})
export class CheckoutComponent implements OnInit {
  step = 2;
id : string | null = null

  checkOutForm!: FormGroup;
  isSubmitting = false;
  submitError = '';

  constructor(private fb: FormBuilder) {}
  private readonly activatedRoute = inject(ActivatedRoute)
  private readonly cartService = inject(CartService)
  private readonly router = inject(Router)

  ngOnInit(): void {
    this.initForm();
    this.getCartId();
    this.setupStepProgression();
  }

getCartId():void{
  this.activatedRoute.paramMap.subscribe({
   next : (urlParms)=>{

     this.id =  urlParms.get('id')

   }





  })


}


submitForm(): void {
  this.submitError = '';
  if (this.checkOutForm.valid && this.id) {
    this.isSubmitting = true;
    const returnUrl = window.location.origin;
    this.cartService.checkOutSession(this.id, this.checkOutForm.value, returnUrl).subscribe({
      next: (res: any) => {
        this.isSubmitting = false;
        if (res.status === "success") {
          // open url stripe -- res.session_url
          this.step = 4;
          window.open(res.session_url, '_self');
        }
      },
      error: (err: any) => {
        this.isSubmitting = false;
        this.submitError = err?.error?.message || 'Payment session failed. Please try again.';
      }
    });
  }
}




  // ✅ Initialize form
  initForm(): void {
    this.checkOutForm = this.fb.group({
      shippingAddress: this.fb.group({
        details: ['', [Validators.required, Validators.minLength(3)]],
        phone: ['', [Validators.required, Validators.pattern(/^01[0-9]{9}$/)]],
        city: ['', Validators.required],
      }),
    });
  }

  // ✅ Step navigation
  goToStep(newStep: number): void {
    this.step = newStep;
  }

  private setupStepProgression(): void {
    const addressGroup = this.checkOutForm.get('shippingAddress');
    addressGroup?.statusChanges.subscribe((status) => {
      if (status === 'VALID') {
        this.step = 3;
      } else {
        this.step = 2;
      }
    });
  }

  submitCash(): void {
    this.submitError = '';
    if (this.checkOutForm.valid && this.id) {
      this.isSubmitting = true;
      this.cartService.createCashOrder(this.id, this.checkOutForm.value).subscribe({
        next: (res: any) => {
          this.isSubmitting = false;
          if (res.status === 'success') {
            this.step = 4;
            this.router.navigate(['/allorders']);
          }
        },
        error: (err: any) => {
          this.isSubmitting = false;
          this.submitError = err?.error?.message || 'Cash order failed. Please try again.';
        }
      });
    }
  }
}
