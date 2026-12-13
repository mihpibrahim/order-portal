import { Routes } from '@angular/router';
import { PriceListPage } from './price-list/price-list-page';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'price-list' },
  { path: 'price-list', component: PriceListPage, title: 'Order Portal – Price list' },
  { path: '**', redirectTo: 'price-list' },
];
