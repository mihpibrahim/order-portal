import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { BuyerSession } from '../buyer/buyer-session';
import { CartQuote } from './cart-api';
import { CartService, MAX_QUANTITY } from './cart.service';

const answer = (total: number): CartQuote => ({ lines: [], total });
const CUSTOMER_1 = '/api/customers/1/cart/quote';
const CUSTOMER_2 = '/api/customers/2/cart/quote';

describe('CartService', () => {
  let http: HttpTestingController;
  let session: BuyerSession;
  let cart: CartService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    session = TestBed.inject(BuyerSession);
    cart = TestBed.inject(CartService);
    TestBed.tick();
  });

  afterEach(() => http.verify());

  // Acceptance criterion 1: adding or removing items updates the total.
  it('asks the API for a new total every time an item is added, changed or removed', () => {
    cart.add('RICE-5KG');
    TestBed.tick();
    let request = http.expectOne(CUSTOMER_1);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ lines: [{ sku: 'RICE-5KG', quantity: 1 }] });
    request.flush(answer(2450));
    expect(cart.quote()?.total).toBe(2450);

    cart.setQuantity('RICE-5KG', 2);
    TestBed.tick();
    request = http.expectOne(CUSTOMER_1);
    expect(request.request.body).toEqual({ lines: [{ sku: 'RICE-5KG', quantity: 2 }] });
    request.flush(answer(4900));
    expect(cart.quote()?.total).toBe(4900);

    cart.add('OIL-3L');
    TestBed.tick();
    request = http.expectOne(CUSTOMER_1);
    expect(request.request.body).toEqual({
      lines: [{ sku: 'RICE-5KG', quantity: 2 }, { sku: 'OIL-3L', quantity: 1 }],
    });
    request.flush(answer(6790));
    expect(cart.quote()?.total).toBe(6790);

    cart.remove('RICE-5KG');
    TestBed.tick();
    request = http.expectOne(CUSTOMER_1);
    expect(request.request.body).toEqual({ lines: [{ sku: 'OIL-3L', quantity: 1 }] });
    request.flush(answer(1890));
    expect(cart.quote()?.total).toBe(1890);

    cart.remove('OIL-3L');
    TestBed.tick();
    http.expectNone(CUSTOMER_1); // an empty cart needs no call
    expect(cart.quote()).toBeNull();
    expect(cart.itemCount()).toBe(0);
  });

  // Acceptance criterion 2: the total uses the selected customer's price list.
  it('prices the cart for the selected customer and sends only sku and quantity', () => {
    cart.add('RICE-5KG');
    TestBed.tick();
    const first = http.expectOne(CUSTOMER_1);
    first.flush(answer(2450));
    expect(Object.keys(first.request.body)).toEqual(['lines']);
    expect(Object.keys(first.request.body.lines[0]).sort()).toEqual(['quantity', 'sku']);

    session.select(2);
    TestBed.tick();
    cart.add('RICE-5KG');
    TestBed.tick();
    const second = http.expectOne(CUSTOMER_2);
    second.flush(answer(2390));

    expect(cart.quote()?.total).toBe(2390);
  });

  it('switching customer clears the cart and remembers why', () => {
    cart.add('RICE-5KG');
    cart.add('RICE-5KG');
    TestBed.tick();
    http.expectOne(CUSTOMER_1).flush(answer(4900));
    expect(cart.itemCount()).toBe(2);

    session.select(2);
    TestBed.tick();

    expect(cart.lines()).toEqual([]);
    expect(cart.itemCount()).toBe(0);
    expect(cart.quote()).toBeNull();
    expect(cart.notice()).toEqual({ customerName: 'Blue Harbor Mart' });
    http.expectNone(CUSTOMER_2); // nothing to price for the new customer

    cart.dismissNotice();
    expect(cart.notice()).toBeNull();
  });

  it('gives no notice when the cart was already empty', () => {
    session.select(2);
    TestBed.tick();

    expect(cart.notice()).toBeNull();
  });

  it('ignores a slow answer from before the latest change', () => {
    cart.add('RICE-5KG');
    TestBed.tick();
    const slow = http.expectOne(CUSTOMER_1);

    cart.add('OIL-3L');
    TestBed.tick();
    expect(slow.cancelled).toBe(true);
    http.expectOne(CUSTOMER_1).flush(answer(6790));

    expect(cart.quote()?.total).toBe(6790);
  });

  it('keeps the last total while a change is on its way, reports an error, and retries', () => {
    cart.add('RICE-5KG');
    TestBed.tick();
    http.expectOne(CUSTOMER_1).flush(answer(2450));

    cart.setQuantity('RICE-5KG', 3);
    TestBed.tick();
    expect(cart.quoteStatus()).toBe('loading');
    expect(cart.quote()?.total).toBe(2450);

    http.expectOne(CUSTOMER_1).flush('error', { status: 500, statusText: 'Server Error' });
    expect(cart.quoteStatus()).toBe('error');

    cart.retry();
    TestBed.tick();
    http.expectOne(CUSTOMER_1).flush(answer(7350));
    expect(cart.quoteStatus()).toBe('ready');
    expect(cart.quote()?.total).toBe(7350);
  });

  it('keeps a quantity between 1 and 999', () => {
    expect(MAX_QUANTITY).toBe(999);
    expect(cart.setQuantity('RICE-5KG', 0)).toBe(1);
    expect(cart.setQuantity('RICE-5KG', 2.7)).toBe(2);
    expect(cart.setQuantity('RICE-5KG', 20000)).toBe(999);
    expect(cart.setQuantity('RICE-5KG', NaN)).toBe(1);
  });
});
