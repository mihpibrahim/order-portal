import { Injectable, computed, signal } from '@angular/core';
import { TEMPORARY_CUSTOMERS } from './temporary-customers';

/**
 * TEMPORARY: the "Buying as" choice stands in for sign-in.
 * When sign-in exists, this service reads the customer from the signed-in buyer instead.
 */
@Injectable({ providedIn: 'root' })
export class BuyerSession {
  readonly customers = TEMPORARY_CUSTOMERS;

  private readonly selectedId = signal(TEMPORARY_CUSTOMERS[0].id);
  readonly customerId = this.selectedId.asReadonly();
  readonly customer = computed(
    () => this.customers.find((c) => c.id === this.selectedId()) ?? this.customers[0],
  );

  select(id: number): void {
    if (this.customers.some((c) => c.id === id)) {
      this.selectedId.set(id);
    }
  }
}
