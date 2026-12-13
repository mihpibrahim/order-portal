import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { BuyingAsPicker } from './buyer/buying-as-picker';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, BuyingAsPicker],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
