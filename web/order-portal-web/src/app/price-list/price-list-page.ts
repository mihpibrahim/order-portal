import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { BuyerSession } from '../buyer/buyer-session';
import { CartService } from '../cart/cart.service';
import { PriceListApi, PriceListItem } from './price-list-api';

type PriceListState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'empty' }
  | { status: 'loaded'; items: PriceListItem[] };

const LOADING: PriceListState = { status: 'loading' };

@Component({
  selector: 'app-price-list-page',
  imports: [DecimalPipe],
  templateUrl: './price-list-page.html',
  styleUrl: './price-list-page.scss',
})
export class PriceListPage {
  protected readonly session = inject(BuyerSession);
  private readonly api = inject(PriceListApi);
  private readonly cart = inject(CartService);

  private readonly attempt = signal(0);
  private readonly request = computed(() => ({
    customerId: this.session.customerId(),
    attempt: this.attempt(),
  }));

  // A new request (other customer, or Retry) cancels the old one and clears the old rows at once,
  // so a previous customer's prices can never stay on screen.
  protected readonly state = toSignal(
    toObservable(this.request).pipe(
      switchMap(({ customerId }) =>
        this.api.getPriceList(customerId).pipe(
          map((items): PriceListState => (items.length ? { status: 'loaded', items } : { status: 'empty' })),
          catchError(() => of<PriceListState>({ status: 'error' })),
          startWith(LOADING),
        ),
      ),
    ),
    { initialValue: LOADING },
  );

  // "<product> added to cart". Forgotten when the customer changes, because the cart is cleared then.
  protected readonly added = linkedSignal<number, string | null>({
    source: this.session.customerId,
    computation: () => null,
  });

  protected readonly skeletonRows = [
    [52, 60, 50],
    [40, 70, 50],
    [46, 55, 35],
    [36, 62, 50],
  ];

  protected retry(): void {
    this.attempt.update((n) => n + 1);
  }

  protected addToCart(item: PriceListItem): void {
    this.cart.add(item.sku);
    this.added.set(item.name);
  }
}
