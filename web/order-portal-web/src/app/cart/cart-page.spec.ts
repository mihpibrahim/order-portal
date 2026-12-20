import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BuyerSession } from '../buyer/buyer-session';
import { CartQuote, CartQuoteLine } from './cart-api';
import { CartPage } from './cart-page';
import { CartService } from './cart.service';

const CUSTOMER_1 = '/api/customers/1/cart/quote';
const CUSTOMER_2 = '/api/customers/2/cart/quote';

const rice = (unitPrice: number, quantity: number, lineTotal: number): CartQuoteLine => ({
  sku: 'RICE-5KG', name: 'Basmati Rice', unit: '5 kg bag', unitPrice, quantity, lineTotal,
});
const oil = (unitPrice: number, quantity: number, lineTotal: number): CartQuoteLine => ({
  sku: 'OIL-3L', name: 'Cooking Oil', unit: '3 litre tin', unitPrice, quantity, lineTotal,
});
const answer = (total: number, ...lines: CartQuoteLine[]): CartQuote => ({ lines, total });

describe('CartPage', () => {
  let http: HttpTestingController;
  let session: BuyerSession;
  let cart: CartService;
  let fixture: ComponentFixture<CartPage>;
  let page: HTMLElement;

  async function settle(): Promise<void> {
    TestBed.tick();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  const rows = () =>
    Array.from(page.querySelectorAll('tbody tr')).map((tr) => {
      const cells = tr.querySelectorAll('td');
      return [
        tr.querySelector('th')?.textContent?.trim(),
        cells[0].textContent?.trim(),
        cells[1].textContent?.trim(),
        (tr.querySelector('input') as HTMLInputElement).value,
        cells[3].textContent?.trim(),
      ];
    });
  const total = () => page.querySelector('tfoot .total')?.textContent?.trim();

  function setQuantity(sku: string, value: string): void {
    const input = page.querySelector(`#qty-${sku}`) as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('change'));
  }

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    session = TestBed.inject(BuyerSession);
    cart = TestBed.inject(CartService);
    fixture = TestBed.createComponent(CartPage);
    page = fixture.nativeElement as HTMLElement;
    await settle();
  });

  afterEach(() => http.verify());

  it('shows an empty cart with a way back to the price list', () => {
    expect(page.querySelector('.sub')?.textContent).toContain('Buying as Crescent Traders · no items');
    expect(page.textContent).toContain('Your cart is empty');
    expect(page.textContent).toContain('Add products from the price list to start an order.');
    expect(page.querySelector('a.btn')?.getAttribute('href')).toBe('/price-list');
    expect(page.querySelector('table')).toBeNull();
  });

  // Acceptance criterion 1: adding or removing items updates the total.
  it('updates the total when items are added, changed or removed', async () => {
    cart.add('RICE-5KG');
    cart.add('OIL-3L');
    await settle();
    http.expectOne(CUSTOMER_1).flush(answer(4340, rice(2450, 1, 2450), oil(1890, 1, 1890)));
    await settle();

    expect(page.querySelector('.sub')?.textContent).toContain('2 products, 2 items');
    expect(rows()).toEqual([
      ['Basmati Rice', '5 kg bag', '2,450', '1', '2,450'],
      ['Cooking Oil', '3 litre tin', '1,890', '1', '1,890'],
    ]);
    expect(total()).toBe('Rs 4,340');

    setQuantity('RICE-5KG', '3');
    await settle();
    const changed = http.expectOne(CUSTOMER_1);
    expect(changed.request.body.lines).toEqual([{ sku: 'RICE-5KG', quantity: 3 }, { sku: 'OIL-3L', quantity: 1 }]);
    changed.flush(answer(9240, rice(2450, 3, 7350), oil(1890, 1, 1890)));
    await settle();
    expect(total()).toBe('Rs 9,240');

    (page.querySelector('button[aria-label="Remove Cooking Oil from cart"]') as HTMLButtonElement).click();
    await settle();
    expect(rows().length).toBe(1); // the removed line is gone at once
    const removed = http.expectOne(CUSTOMER_1);
    expect(removed.request.body.lines).toEqual([{ sku: 'RICE-5KG', quantity: 3 }]);
    removed.flush(answer(7350, rice(2450, 3, 7350)));
    await settle();
    expect(total()).toBe('Rs 7,350');
  });

  it('shows the numbers the API returns and does not calculate prices itself', async () => {
    cart.add('RICE-5KG');
    cart.add('RICE-5KG');
    await settle();
    // Deliberately not 2 x unit price: the page must show what the server says.
    http.expectOne(CUSTOMER_1).flush(answer(2222, rice(2450, 2, 1111)));
    await settle();

    expect(rows()).toEqual([['Basmati Rice', '5 kg bag', '2,450', '2', '1,111']]);
    expect(total()).toBe('Rs 2,222');
  });

  // Acceptance criterion 2: the total uses the selected customer's price list.
  it('prices the cart with the selected customer\'s price list', async () => {
    cart.add('RICE-5KG');
    await settle();
    http.expectOne(CUSTOMER_1).flush(answer(2450, rice(2450, 1, 2450)));
    await settle();
    expect(page.textContent).toContain('2,450');

    session.select(2);
    await settle();
    expect(page.textContent).not.toContain('2,450'); // customer 1's prices are gone

    cart.add('RICE-5KG');
    await settle();
    http.expectOne(CUSTOMER_2).flush(answer(2390, rice(2390, 1, 2390)));
    await settle();

    expect(page.querySelector('.sub')?.textContent).toContain('Buying as Blue Harbor Mart');
    expect(rows()).toEqual([['Basmati Rice', '5 kg bag', '2,390', '1', '2,390']]);
    expect(total()).toBe('Rs 2,390');
    expect(page.textContent).not.toContain('2,450');
  });

  it('switching customer clears the cart and tells the buyer why', async () => {
    cart.add('RICE-5KG');
    await settle();
    http.expectOne(CUSTOMER_1).flush(answer(2450, rice(2450, 1, 2450)));
    await settle();

    session.select(2);
    await settle();

    expect(page.textContent).toContain("You're now buying as Blue Harbor Mart.");
    expect(page.textContent).toContain('Your cart was cleared because each customer has its own prices.');
    expect(page.textContent).toContain('Your cart is empty');
    expect(page.querySelector('table')).toBeNull();
    http.expectNone(CUSTOMER_2);

    (page.querySelector('.notice button') as HTMLButtonElement).click();
    await settle();
    expect(page.querySelector('.notice')).toBeNull();
  });

  it('refuses a quantity outside 1 to 999 and shows a message next to that line', async () => {
    cart.add('RICE-5KG');
    await settle();
    http.expectOne(CUSTOMER_1).flush(answer(2450, rice(2450, 1, 2450)));
    await settle();

    const message = () => page.querySelector('#qty-error-RICE-5KG');
    const input = () => page.querySelector('#qty-RICE-5KG') as HTMLInputElement;

    for (const bad of ['0', '1000', '2.5', '']) {
      setQuantity('RICE-5KG', bad);
      await settle();
      expect(message()?.textContent?.trim()).toBe('Enter a whole number from 1 to 999.');
      expect(input().getAttribute('aria-invalid')).toBe('true');
      expect(input().getAttribute('aria-describedby')).toBe('qty-error-RICE-5KG');
      http.expectNone(CUSTOMER_1); // nothing is sent to the server
      expect(cart.lines()).toEqual([{ sku: 'RICE-5KG', quantity: 1 }]); // the cart keeps its last good quantity
      expect(total()).toBe('Rs 2,450');
    }

    setQuantity('RICE-5KG', '999');
    await settle();
    expect(message()).toBeNull();
    const accepted = http.expectOne(CUSTOMER_1);
    expect(accepted.request.body.lines).toEqual([{ sku: 'RICE-5KG', quantity: 999 }]);
    accepted.flush(answer(2447550, rice(2450, 999, 2447550)));
    await settle();
    expect(total()).toBe('Rs 2,447,550');

    setQuantity('RICE-5KG', '1000');
    await settle();
    expect(message()).not.toBeNull();
    setQuantity('RICE-5KG', '3');
    await settle();
    expect(message()).toBeNull();
    http.expectOne(CUSTOMER_1).flush(answer(7350, rice(2450, 3, 7350)));
  });

  it('removes the message together with the line it belongs to', async () => {
    cart.add('RICE-5KG');
    await settle();
    http.expectOne(CUSTOMER_1).flush(answer(2450, rice(2450, 1, 2450)));
    await settle();

    setQuantity('RICE-5KG', '0');
    await settle();
    expect(page.querySelector('.qty-error')).not.toBeNull();

    (page.querySelector('button[aria-label="Remove Basmati Rice from cart"]') as HTMLButtonElement).click();
    await settle();
    expect(page.querySelector('.qty-error')).toBeNull();
    expect(page.textContent).toContain('Your cart is empty');
  });

  it('shows an error message with Retry when the total cannot be loaded', async () => {
    cart.add('RICE-5KG');
    await settle();
    http.expectOne(CUSTOMER_1).flush('error', { status: 500, statusText: 'Server Error' });
    await settle();

    const alert = page.querySelector('[role="alert"]');
    expect(alert?.textContent).toContain('Cart total not available');

    (alert?.querySelector('button') as HTMLButtonElement).click();
    await settle();
    http.expectOne(CUSTOMER_1).flush(answer(2450, rice(2450, 1, 2450)));
    await settle();

    expect(page.querySelector('[role="alert"]')).toBeNull();
    expect(total()).toBe('Rs 2,450');
  });
});
