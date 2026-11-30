import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RouterOutlet } from '@angular/router';

type HealthState = 'checking' | 'connected' | 'unreachable';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  private readonly http = inject(HttpClient);

  protected readonly title = signal('order-portal-web');
  protected readonly health = signal<HealthState>('checking');

  constructor() {
    this.http.get<{ status: string }>('/api/health').subscribe({
      next: (body) => this.health.set(body.status === 'ok' ? 'connected' : 'unreachable'),
      error: () => this.health.set('unreachable'),
    });
  }
}
