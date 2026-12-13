import { Component, inject } from '@angular/core';
import { BuyerSession } from './buyer-session';

/** TEMPORARY: replaces sign-in. Remove together with BuyerSession's customer list. */
@Component({
  selector: 'app-buying-as-picker',
  template: `
    <label for="buying-as">Buying as</label>
    <select id="buying-as" aria-describedby="buying-as-note" (change)="choose($event)">
      @for (c of session.customers; track c.id) {
        <option [value]="c.id" [selected]="c.id === session.customerId()">{{ c.name }}</option>
      }
    </select>
    <span id="buying-as-note" class="temp">Temporary · until sign-in</span>
  `,
  styles: `
    :host { margin-left: auto; display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; }
    label { font-size: 14px; font-weight: 600; }
    select {
      height: 40px; min-width: 220px; padding: 0 12px; font: inherit; font-size: 15px;
      color: var(--ink); background: var(--surface);
      border: 1px solid var(--input-border); border-radius: 6px;
    }
    .temp {
      font-size: 12px; font-weight: 600; color: var(--temp-ink); background: var(--temp-bg);
      border: 1px solid var(--temp-border); border-radius: 999px; padding: 2px 10px;
    }
  `,
})
export class BuyingAsPicker {
  protected readonly session = inject(BuyerSession);

  protected choose(event: Event): void {
    this.session.select(Number((event.target as HTMLSelectElement).value));
  }
}
