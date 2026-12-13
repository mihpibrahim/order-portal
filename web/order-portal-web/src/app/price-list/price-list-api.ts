import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface PriceListItem {
  sku: string;
  name: string;
  unit: string;
  price: number;
}

@Injectable({ providedIn: 'root' })
export class PriceListApi {
  private readonly http = inject(HttpClient);

  getPriceList(customerId: number): Observable<PriceListItem[]> {
    return this.http.get<PriceListItem[]>(`/api/customers/${customerId}/price-list`);
  }
}
