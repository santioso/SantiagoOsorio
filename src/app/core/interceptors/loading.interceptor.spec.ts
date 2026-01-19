import { TestBed } from '@angular/core/testing';
import { HttpRequest, HttpEvent } from '@angular/common/http';
import { loadingInterceptor } from './loading.interceptor';
import { LoadingService } from '../services/loading.service';
import { of } from 'rxjs';

describe('LoadingInterceptor', () => {
  let loadingService: jest.Mocked<LoadingService>;

  beforeEach(() => {
    loadingService = {
      setLoading: jest.fn(),
      getLoadingState: jest.fn(),
      isLoading: { asReadonly: jest.fn() } as any
    } as any;

    TestBed.configureTestingModule({
      providers: [
        { provide: LoadingService, useValue: loadingService }
      ]
    });
  });

  it('should set loading to true when request starts', (done) => {
    TestBed.runInInjectionContext(() => {
      const req = new HttpRequest('GET', 'http://localhost:3002/test');
      const next = jest.fn().mockReturnValue(of({} as HttpEvent<any>));

      loadingInterceptor(req, next).subscribe({
        next: () => {
          expect(loadingService.setLoading).toHaveBeenCalledWith(expect.any(String), true);
          done();
        }
      });
    });
  });

  it('should set loading to false when request completes', () => {
    TestBed.runInInjectionContext(() => {
      const req = new HttpRequest('GET', 'http://localhost:3002/test');
      const next = jest.fn().mockReturnValue(of({} as HttpEvent<any>));

      loadingInterceptor(req, next).subscribe({
        next: () => {
          expect(loadingService.setLoading).toHaveBeenCalledWith(expect.any(String), true);
        }
      });

      expect(loadingService.setLoading).toHaveBeenCalledTimes(2); // true y false
      expect(loadingService.setLoading).toHaveBeenNthCalledWith(1, expect.any(String), true);
      expect(loadingService.setLoading).toHaveBeenNthCalledWith(2, expect.any(String), false);
    });
  });

  it('should generate unique request key based on method and URL', (done) => {
    TestBed.runInInjectionContext(() => {
      const req = new HttpRequest('DELETE', 'http://localhost:3002/test');
      const next = jest.fn().mockReturnValue(of({} as HttpEvent<any>));

      loadingInterceptor(req, next).subscribe({
        next: () => {
          expect(loadingService.setLoading).toHaveBeenCalledWith('DELETE-http://localhost:3002/test', true);
          done();
        }
      });
    });
  });
});
