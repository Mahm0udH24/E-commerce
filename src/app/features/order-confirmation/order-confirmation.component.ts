import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PaymentRecordService } from '../../core/services/payments/payment-record.service';

@Component({
  selector: 'app-order-confirmation',
  imports: [RouterLink],
  templateUrl: './order-confirmation.component.html',
  styleUrl: './order-confirmation.component.css'
})
export class OrderConfirmationComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly records = inject(PaymentRecordService);

  orderId = '';
  paid = false;
  cash = false;

  ngOnInit(): void {
    this.orderId = this.route.snapshot.paramMap.get('id') ?? '';
    const record = this.records.get(this.orderId);
    this.paid = record?.status === 'paid';
    this.cash = record ? record.status === 'pending_cod' : true;
  }
}
