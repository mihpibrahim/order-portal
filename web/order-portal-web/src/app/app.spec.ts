import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { CartService } from './cart/cart.service';

describe('App shell', () => {
  async function start() {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return {
      el: fixture.nativeElement as HTMLElement,
      http: TestBed.inject(HttpTestingController),
      router: TestBed.inject(Router),
      fixture,
    };
  }

  it('opens the price list as the start page', async () => {
    const { router, http } = await start();
    expect(router.url).toBe('/price-list');
    http.expectOne('/api/customers/1/price-list');
  });

  it('offers the three seeded customers in a "Buying as" picker marked temporary', async () => {
    const { el, http } = await start();
    const options = Array.from(el.querySelectorAll('#buying-as option')).map((o) => o.textContent?.trim());
    expect(options).toEqual(['Crescent Traders', 'Blue Harbor Mart', 'Northside Supplies']);
    expect(el.querySelector('#buying-as-note')?.textContent).toContain('Temporary · until sign-in');
    http.expectOne('/api/customers/1/price-list');
  });

  it('reloads the price list when the buyer picks another customer', async () => {
    const { el, http, fixture } = await start();
    http.expectOne('/api/customers/1/price-list').flush([]);

    const select = el.querySelector('#buying-as') as HTMLSelectElement;
    select.value = '3';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    await fixture.whenStable();

    http.expectOne('/api/customers/3/price-list');
    expect(el.querySelector('.sub')?.textContent).toContain('Northside Supplies');
  });

  it('shows a Cart link in the header with the number of items', async () => {
    const { el, fixture } = await start();
    const link = el.querySelector('app-cart-link a') as HTMLAnchorElement;
    expect(link.getAttribute('aria-label')).toBe('Cart, 0 items');
    expect(link.getAttribute('href')).toBe('/cart');

    const cart = TestBed.inject(CartService);
    cart.add('RICE-5KG');
    cart.add('OIL-3L');
    TestBed.tick();
    fixture.detectChanges();

    expect(link.getAttribute('aria-label')).toBe('Cart, 2 items');
    expect(link.querySelector('.count')?.textContent?.trim()).toBe('2');
  });
});
