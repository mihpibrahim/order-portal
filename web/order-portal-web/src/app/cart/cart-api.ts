import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

/** What the browser sends: a product code and a quantity. Never a price. */
export interface CartLine {
  sku: string;
  quantity: number;
}

/** What the API answers. Every price in it was set by the server. */
export interface CartQuoteLine {
  sku: string;
  name: string;
  unit: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface CartQuote {
  lines: CartQuoteLine[];
  total: number;
}

@Injectable({ providedIn: 'root' })
export class CartQuoteApi {
  private readonly http = inject(HttpClient);

  quote(customerId: number, lines: CartLine[]): Observable<CartQuote> {
    return this.http.post<CartQuote>(`/api/customers/${customerId}/cart/quote`, {
      lines: lines.map(({ sku, quantity }) => ({ sku, quantity })),
    });
  }
}
