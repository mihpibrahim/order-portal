import { Routes } from '@angular/router';
import { CartPage } from './cart/cart-page';
import { PriceListPage } from './price-list/price-list-page';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'price-list' },
  { path: 'price-list', component: PriceListPage, title: 'Order Portal – Price list' },
  { path: 'cart', component: CartPage, title: 'Order Portal – Cart' },
  { path: '**', redirectTo: 'price-list' },
];
