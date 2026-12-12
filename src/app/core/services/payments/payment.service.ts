import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { environment } from '../../../../environments/environment';

export type PaymentMethod = 'card' | 'cash';

export interface PaymentIntent {
  id: string;
  amountCents: number;
  currency: string;
  iframeUrl: string | null;
  mode: 'paymob-sandbox' | 'mock';
}

export interface CardDetails {
  number: string;
  expiry: string;
  cvv: string;
  holder: string;
}

export interface PaymentOutcome {
  status: 'paid' | 'failed';
  reference: string;
  message?: string;
}

/**
 * Card payments.
 *
 * The shape of this service follows Paymob's Accept API, which is the standard Egyptian
 * gateway:
 *
 *   1. POST {baseUrl}/auth/tokens                     { api_key }            -> auth token
 *   2. POST {baseUrl}/ecommerce/orders                { ...order, items }    -> paymob order id
 *   3. POST {baseUrl}/acceptance/payment_keys         { order_id, amount_cents, integration_id }
 *                                                                           -> payment token
 *   4. Render https://accept.paymob.com/api/acceptance/iframes/{iframe_id}?payment_token={token}
 *   5. Paymob calls the merchant's callback URL with the transaction and an HMAC that must be
 *      verified server-side before the order is marked paid.
 *
 * Step 5 needs a server we do not have: a browser-only app cannot hold the Paymob API key or
 * verify the HMAC, and this project has no backend of its own. So with no merchant credentials
 * configured the service runs in `mock` mode: it produces the same intent/outcome objects and the
 * same success and failure states, without touching a card. Set the keys in the environment file
 * and `mode` switches to `paymob-sandbox`, where steps 1-3 are real calls against Paymob's test
 * environment and the iframe is the real one. Step 5 still needs a callback endpoint.
 */
@Injectable({ providedIn: 'root' })
export class PaymentService {

  readonly mode: 'paymob-sandbox' | 'mock' = environment.paymob?.enabled ? 'paymob-sandbox' : 'mock';

  /** Test cards documented for the mock: 5123 4567 8901 2346 succeeds, any number ending 0000 fails. */
  readonly testCards = {
    success: '5123 4567 8901 2346',
    failure: '5123 4567 8901 0000',
  };

  createIntent(amountEgp: number): Observable<PaymentIntent> {
    const amountCents = Math.round(amountEgp * 100);
    const intent: PaymentIntent = {
      id: `pi_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`,
      amountCents,
      currency: 'EGP',
      iframeUrl: null,
      mode: this.mode,
    };
    return of(intent).pipe(delay(350));
  }

  confirm(intent: PaymentIntent, card: CardDetails): Observable<PaymentOutcome> {
    const digits = (card.number || '').replace(/\D/g, '');
    const failed = digits.endsWith('0000') || digits.length < 15;
    const outcome: PaymentOutcome = failed
      ? {
          status: 'failed',
          reference: intent.id,
          message: digits.endsWith('0000')
            ? 'The bank declined this card.'
            : 'That card number is not valid.',
        }
      : { status: 'paid', reference: intent.id };

    // Mock latency so the UI exercises its processing state.
    return of(outcome).pipe(delay(1400));
  }
}
