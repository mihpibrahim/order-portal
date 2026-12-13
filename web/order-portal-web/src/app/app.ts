import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { BuyingAsPicker } from './buyer/buying-as-picker';
import { CartLink } from './cart/cart-link';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, BuyingAsPicker, CartLink],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
