import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

/** Settings that differ per environment. They are read from /config.json when the app starts. */
@Injectable({ providedIn: 'root' })
export class RuntimeConfigService {
  private readonly http = inject(HttpClient);
  private loadedApiUrl = '';

  get apiUrl(): string {
    if (!this.loadedApiUrl) {
      throw new Error('config.json has not been loaded yet');
    }
    return this.loadedApiUrl;
  }

  async load(): Promise<void> {
    const config = await firstValueFrom(this.http.get<{ apiUrl?: unknown }>('/config.json'));
    if (typeof config?.apiUrl !== 'string' || !config.apiUrl) {
      throw new Error('config.json must contain "apiUrl"');
    }
    this.loadedApiUrl = config.apiUrl;
  }
}
