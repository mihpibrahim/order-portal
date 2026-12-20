import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BuyerSession } from '../buyer/buyer-session';
import { CartService, MAX_QUANTITY, MIN_QUANTITY, isAllowedQuantity } from './cart.service';

@Component({
  selector: 'app-cart-page',
  imports: [DecimalPipe, RouterLink],
  templateUrl: './cart-page.html',
  styleUrl: './cart-page.scss',
})
export class CartPage {
  protected readonly session = inject(BuyerSession);
  protected readonly cart = inject(CartService);
  protected readonly minQuantity = MIN_QUANTITY;
  protected readonly maxQuantity = MAX_QUANTITY;

  // Lines whose typed quantity is not allowed. Reset when the buyer switches customer.
  protected readonly invalidSkus = linkedSignal({
    source: () => this.session.customer(),
    computation: (): ReadonlySet<string> => new Set<string>(),
  });

  protected readonly summary = computed(() => {
    const products = this.cart.productCount();
    const items = this.cart.itemCount();
    if (products === 0) {
      return 'no items';
    }
    return `${products} ${products === 1 ? 'product' : 'products'}, ${items} ${items === 1 ? 'item' : 'items'}`;
  });

  // Rows come from the server's last answer. Only lines still in the cart are shown, so a removed
  // line disappears at once. Names and prices are never worked out here.
  protected readonly rows = computed(() => {
    const quantities = new Map(this.cart.lines().map((line) => [line.sku, line.quantity]));
    return (this.cart.quote()?.lines ?? [])
      .filter((line) => quantities.has(line.sku))
      .map((line) => ({ ...line, quantity: quantities.get(line.sku)! }));
  });

  protected changeQuantity(sku: string, event: Event): void {
    const input = event.target as HTMLInputElement;
    const typed = input.value.trim() === '' ? NaN : Number(input.value);
    if (!isAllowedQuantity(typed)) {
      // Not saved, nothing sent to the server. The cart keeps its last good quantity.
      this.invalidSkus.update((skus) => new Set(skus).add(sku));
      return;
    }
    this.clearInvalid(sku);
    this.cart.setQuantity(sku, typed);
  }

  protected remove(sku: string): void {
    this.clearInvalid(sku);
    this.cart.remove(sku);
  }

  private clearInvalid(sku: string): void {
    this.invalidSkus.update((skus) => {
      const next = new Set(skus);
      next.delete(sku);
      return next;
    });
  }
}
