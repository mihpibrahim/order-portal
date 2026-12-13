import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BuyerSession } from '../buyer/buyer-session';
import { CartService } from '../cart/cart.service';
import { PriceListItem } from './price-list-api';
import { PriceListPage } from './price-list-page';

const CRESCENT: PriceListItem[] = [
  { sku: 'RICE-5KG', name: 'Basmati Rice', unit: '5 kg bag', price: 2450 },
  { sku: 'OIL-3L', name: 'Cooking Oil', unit: '3 litre tin', price: 1890 },
  { sku: 'SUGAR-1KG', name: 'White Sugar', unit: '1 kg pack', price: 165 },
];
const BLUE_HARBOR: PriceListItem[] = [
  { sku: 'RICE-5KG', name: 'Basmati Rice', unit: '5 kg bag', price: 2390 },
  { sku: 'OIL-3L', name: 'Cooking Oil', unit: '3 litre tin', price: 1850 },
  { sku: 'SUGAR-1KG', name: 'White Sugar', unit: '1 kg pack', price: 160 },
];

describe('PriceListPage', () => {
  let http: HttpTestingController;
  let session: BuyerSession;
  let fixture: ComponentFixture<PriceListPage>;
  let page: HTMLElement;

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  const rows = () =>
    Array.from(page.querySelectorAll('tbody tr')).map((tr) =>
      Array.from(tr.children).slice(0, 3).map((cell) => cell.textContent?.trim()),
    );

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    session = TestBed.inject(BuyerSession);
    fixture = TestBed.createComponent(PriceListPage);
    page = fixture.nativeElement as HTMLElement;
    await settle();
  });

  it('shows the prices that match the selected customer\'s list', async () => {
    http.expectOne('/api/customers/1/price-list').flush(CRESCENT);
    await settle();

    expect(page.querySelector('.sub')?.textContent).toContain('Prices for Crescent Traders, per unit, in Rs.');
    expect(rows()).toEqual([
      ['Basmati Rice', '5 kg bag', '2,450'],
      ['Cooking Oil', '3 litre tin', '1,890'],
      ['White Sugar', '1 kg pack', '165'],
    ]);
  });

  it('never leaves the previous customer\'s prices on screen when the customer changes', async () => {
    http.expectOne('/api/customers/1/price-list').flush(CRESCENT);
    await settle();

    session.select(2);
    await settle();

    // Waiting for customer 2: customer 1's prices are already gone.
    expect(page.textContent).not.toContain('2,450');
    expect(page.querySelectorAll('tbody th').length).toBe(0);

    http.expectOne('/api/customers/2/price-list').flush(BLUE_HARBOR);
    await settle();

    expect(rows()).toEqual([
      ['Basmati Rice', '5 kg bag', '2,390'],
      ['Cooking Oil', '3 litre tin', '1,850'],
      ['White Sugar', '1 kg pack', '160'],
    ]);
    expect(page.textContent).not.toContain('2,450');
  });

  it('ignores a slow answer for the previous customer', async () => {
    const first = http.expectOne('/api/customers/1/price-list');

    session.select(2);
    await settle();

    expect(first.cancelled).toBe(true);
    http.expectOne('/api/customers/2/price-list').flush(BLUE_HARBOR);
    await settle();

    expect(page.textContent).not.toContain('2,450');
    expect(rows()[0]).toEqual(['Basmati Rice', '5 kg bag', '2,390']);
  });

  it('shows a loading message while the prices are on their way', () => {
    expect(page.querySelector('.loading[role="status"]')?.textContent).toContain('Loading prices…');
    expect(page.querySelector('table')?.getAttribute('aria-busy')).toBe('true');
    http.expectOne('/api/customers/1/price-list');
  });

  it('shows a clear error message when the API cannot be reached, and Retry loads again', async () => {
    http
      .expectOne('/api/customers/1/price-list')
      .flush('error', { status: 500, statusText: 'Server Error' });
    await settle();

    const alert = page.querySelector('[role="alert"]');
    expect(alert?.textContent).toContain('API not reachable');
    expect(alert?.textContent).toContain("We couldn't load the price list from the server");

    (alert?.querySelector('button') as HTMLButtonElement).click();
    await settle();
    http.expectOne('/api/customers/1/price-list').flush(CRESCENT);
    await settle();

    expect(page.querySelector('[role="alert"]')).toBeNull();
    expect(rows().length).toBe(3);
  });

  it('shows a message when the price list is empty', async () => {
    http.expectOne('/api/customers/1/price-list').flush([]);
    await settle();

    expect(page.textContent).toContain('No products on this price list');
    expect(page.textContent).toContain('Crescent Traders has no prices set up yet.');
    expect(page.querySelector('table')).toBeNull();
  });

  it('adds a product to the cart from its row', async () => {
    http.expectOne('/api/customers/1/price-list').flush(CRESCENT);
    await settle();
    const cart = TestBed.inject(CartService);

    const addRice = page.querySelector('button[aria-label="Add Basmati Rice to cart"]') as HTMLButtonElement;
    addRice.click();
    await settle();

    expect(cart.lines()).toEqual([{ sku: 'RICE-5KG', quantity: 1 }]);
    expect(page.querySelector('.added')?.textContent).toContain('Basmati Rice added to cart');

    addRice.click();
    await settle();
    expect(cart.lines()).toEqual([{ sku: 'RICE-5KG', quantity: 2 }]);
  });
});
