import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { RuntimeConfigService } from './runtime-config.service';

describe('RuntimeConfigService', () => {
  let service: RuntimeConfigService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(RuntimeConfigService);
    http = TestBed.inject(HttpTestingController);
  });

  it('should read the API address from config.json', async () => {
    const loading = service.load();
    http.expectOne('/config.json').flush({ apiUrl: 'https://api.example.com' });
    await loading;
    expect(service.apiUrl).toBe('https://api.example.com');
  });

  it('should reject a config.json without an API address', async () => {
    const loading = service.load();
    http.expectOne('/config.json').flush({});
    await expect(loading).rejects.toThrow('apiUrl');
  });

  it('should not give an address before config.json is loaded', () => {
    expect(() => service.apiUrl).toThrow('not been loaded');
  });
});
