import { Injectable, computed, inject, linkedSignal, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { Observable, catchError, map, of, startWith, switchMap } from 'rxjs';
import { BuyerSession } from '../buyer/buyer-session';
import { CartLine, CartQuote, CartQuoteApi } from './cart-api';

export const MIN_QUANTITY = 1;
/** The largest quantity for one line. The API refuses anything above this. */
export const MAX_QUANTITY = 999;

/** The cart rule: a whole number from 1 to 999. The API enforces the same rule. */
export function isAllowedQuantity(quantity: number): boolean {
  return Number.isInteger(quantity) && quantity >= MIN_QUANTITY && quantity <= MAX_QUANTITY;
}

interface CartState {
  lines: CartLine[];
  notice: { customerName: string } | null;
}

export type QuoteStatus = 'loading' | 'ready' | 'error';

interface QuoteState {
  status: QuoteStatus;
  quote: CartQuote | null;
}

type QuoteEvent =
  | { kind: 'empty' }
  | { kind: 'loading' }
  | { kind: 'ready'; quote: CartQuote }
  | { kind: 'error' };

function nextQuoteState(previous: QuoteState, event: QuoteEvent): QuoteState {
  switch (event.kind) {
    case 'empty':
      return { status: 'ready', quote: null };
    case 'loading':
      return { status: 'loading', quote: previous.quote };
    case 'ready':
      return { status: 'ready', quote: event.quote };
    case 'error':
      return { status: 'error', quote: previous.quote };
  }
}

/**
 * The buyer's cart, kept in signals only (no storage, no database).
 * It holds product codes and quantities. Prices only ever come from the server's quote.
 */
@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly session = inject(BuyerSession);
  private readonly api = inject(CartQuoteApi);

  // The cart belongs to one customer. When the customer changes, a new empty cart starts and
  // we remember that items were thrown away, so the cart page can tell the buyer why.
  private readonly cart = linkedSignal<number, CartState>({
    source: this.session.customerId,
    computation: (_customerId, previous) => ({
      lines: [],
      notice:
        previous && (previous.value.lines.length > 0 || previous.value.notice)
          ? { customerName: this.session.customer().name }
          : null,
    }),
  });

  readonly lines = computed(() => this.cart().lines);
  readonly notice = computed(() => this.cart().notice);
  readonly productCount = computed(() => this.lines().length);
  readonly itemCount = computed(() => this.lines().reduce((sum, line) => sum + line.quantity, 0));

  private readonly attempt = signal(0);
  private readonly request = computed(() => ({
    customerId: this.session.customerId(),
    lines: this.lines(),
    attempt: this.attempt(),
  }));
  private readonly quoteState = signal<QuoteState>({ status: 'ready', quote: null });

  /** The server's last answer for this cart. It is kept while a newer one is on its way. */
  readonly quote = computed(() => this.quoteState().quote);
  readonly quoteStatus = computed(() => this.quoteState().status);

  constructor() {
    // Every change to the cart asks the server for new numbers. A newer change cancels the older request.
    toObservable(this.request)
      .pipe(
        switchMap(({ customerId, lines }): Observable<QuoteEvent> =>
          lines.length === 0
            ? of<QuoteEvent>({ kind: 'empty' })
            : this.api.quote(customerId, lines).pipe(
                map((quote): QuoteEvent => ({ kind: 'ready', quote })),
                catchError(() => of<QuoteEvent>({ kind: 'error' })),
                startWith<QuoteEvent>({ kind: 'loading' }),
              ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((event) => this.quoteState.update((previous) => nextQuoteState(previous, event)));
  }

  add(sku: string): void {
    this.cart.update((cart) => {
      const existing = cart.lines.find((line) => line.sku === sku);
      return {
        ...cart,
        lines: existing
          ? cart.lines.map((line) =>
              line.sku === sku ? { ...line, quantity: Math.min(MAX_QUANTITY, line.quantity + 1) } : line,
            )
          : [...cart.lines, { sku, quantity: 1 }],
      };
    });
  }

  /** Sets a quantity (whole number, 1 to MAX_QUANTITY) and returns the value that was kept. */
  setQuantity(sku: string, quantity: number): number {
    const kept = Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, Number.isFinite(quantity) ? Math.trunc(quantity) : MIN_QUANTITY));
    this.cart.update((cart) => ({
      ...cart,
      lines: cart.lines.map((line) => (line.sku === sku ? { ...line, quantity: kept } : line)),
    }));
    return kept;
  }

  remove(sku: string): void {
    this.cart.update((cart) => ({ ...cart, lines: cart.lines.filter((line) => line.sku !== sku) }));
  }

  dismissNotice(): void {
    this.cart.update((cart) => ({ ...cart, notice: null }));
  }

  retry(): void {
    this.attempt.update((n) => n + 1);
  }
}
