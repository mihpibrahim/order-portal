import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from './cart.service';

@Component({
  selector: 'app-cart-link',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <a routerLink="/cart" routerLinkActive="current" ariaCurrentWhenActive="page" [attr.aria-label]="label()">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.5"></circle><circle cx="18" cy="20" r="1.5"></circle><path d="M2 3h3l2.6 12.2a1 1 0 0 0 1 .8h9.7a1 1 0 0 0 1-.8L21 7H6.2"></path></svg>
      Cart
      <span class="count" [class.zero]="cart.itemCount() === 0">{{ cart.itemCount() }}</span>
    </a>
  `,
  styles: `
    a, a:hover {
      display: inline-flex; align-items: center; gap: 8px; height: 40px; padding: 0 12px 0 14px;
      box-sizing: border-box; border: 1px solid var(--border); border-radius: 6px;
      color: var(--ink); text-decoration: none; font-weight: 600;
    }
    a.current { border-color: var(--accent); background: var(--accent-tint); }
    .count {
      min-width: 22px; height: 22px; padding: 0 7px; box-sizing: border-box; border-radius: 999px;
      background: var(--accent); color: #fff; font-size: 13px; line-height: 22px; text-align: center;
      font-variant-numeric: tabular-nums;
    }
    .count.zero { background: var(--border); color: var(--ink); }
  `,
})
export class CartLink {
  protected readonly cart = inject(CartService);

  protected readonly label = computed(() => {
    const items = this.cart.itemCount();
    return `Cart, ${items} ${items === 1 ? 'item' : 'items'}`;
  });
}
