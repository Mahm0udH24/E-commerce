import { Injectable } from '@angular/core';

export type OrderPaymentStatus = 'paid' | 'pending_cod' | 'failed';

export interface PaymentRecord {
  orderId: string;
  status: OrderPaymentStatus;
  method: 'card' | 'cash';
  reference?: string;
  mode?: 'paymob-sandbox' | 'mock';
  at: string;
}

const KEY = 'freshcart.payments';

/** Keeps the app's own record of how each order was paid. The course API only knows "cash" or "online". */
@Injectable({ providedIn: 'root' })
export class PaymentRecordService {

  private read(): Record<string, PaymentRecord> {
    try {
      return JSON.parse(localStorage.getItem(KEY) || '{}');
    } catch {
      return {};
    }
  }

  save(record: PaymentRecord): void {
    const all = this.read();
    all[record.orderId] = record;
    localStorage.setItem(KEY, JSON.stringify(all));
  }

  get(orderId: string): PaymentRecord | undefined {
    return this.read()[orderId];
  }

  label(orderId: string, isPaid: boolean, method?: string): { text: string; tone: 'paid' | 'pending' | 'failed' } {
    const record = this.get(orderId);
    if (record) {
      if (record.status === 'paid') return { text: 'Paid (card, test)', tone: 'paid' };
      if (record.status === 'failed') return { text: 'Payment failed', tone: 'failed' };
      return { text: 'Cash on delivery', tone: 'pending' };
    }
    if (isPaid) return { text: 'Paid', tone: 'paid' };
    if ((method || '').toLowerCase() === 'cash') return { text: 'Cash on delivery', tone: 'pending' };
    return { text: 'Awaiting payment', tone: 'pending' };
  }
}
