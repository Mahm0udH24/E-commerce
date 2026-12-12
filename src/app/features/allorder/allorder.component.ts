import { RouterLink } from '@angular/router';
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, NgFor, NgIf } from '@angular/common';
import { OrdersService } from '../../core/services/orders/orders.service';
import { AuthService } from '../../core/auth/services/auth.service';
import { PaymentRecordService } from '../../core/services/payments/payment-record.service';

@Component({
  selector: 'app-allorder',
  standalone: true,
  imports: [CommonModule, NgIf, NgFor, RouterLink],
  templateUrl: './allorder.component.html',
  styleUrl: './allorder.component.css'
})
export class AllorderComponent implements OnInit {
  readonly records = inject(PaymentRecordService);
  private readonly ordersService = inject(OrdersService);
  private readonly authService = inject(AuthService);

  isLoading = false;
  isError = false;
  errorMessage = '';
  orders: any[] = [];

  ngOnInit(): void {
    this.loadOrders();
  }

  private loadOrders(): void {
    this.isLoading = true;
    this.isError = false;
    this.errorMessage = '';

    const user = this.authService.decodeToken();
    const userId = user?.id || user?._id;
    if (!userId) {
      this.isLoading = false;
      this.isError = true;
      this.errorMessage = 'Unable to get user id.';
      return;
    }

    this.ordersService.getUserOrders(userId).subscribe({
      next: (res) => {
        this.orders = res?.length ? res : [];
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.isError = true;
        this.errorMessage = err?.error?.message || 'Failed to load orders.';
      }
    });
  }

  clearOrders(): void {
    this.orders = [];
    this.errorMessage = '';
  }
}
