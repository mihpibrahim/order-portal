import { DecimalPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BuyerSession } from '../buyer/buyer-session';
import { CartService, MAX_QUANTITY } from './cart.service';

@Component({
  selector: 'app-cart-page',
  imports: [DecimalPipe, RouterLink],
  templateUrl: './cart-page.html',
  styleUrl: './cart-page.scss',
})
export class CartPage {
  protected readonly session = inject(BuyerSession);
  protected readonly cart = inject(CartService);
  protected readonly maxQuantity = MAX_QUANTITY;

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
    // Show the kept value, e.g. 1 when the buyer typed 0.
    input.value = String(this.cart.setQuantity(sku, parseInt(input.value, 10)));
  }
}
