import { TestBed } from '@angular/core/testing';
import { LoadingService } from './loading.service';

describe('LoadingService', () => {
  let service: LoadingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LoadingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initialize with empty loading requests', () => {
    expect(service.isLoading().size).toBe(0);
  });

  it('should set loading to true for a request', () => {
    service.setLoading('GET-http://localhost:3002/test', true);
    expect(service.getLoadingState('GET-http://localhost:3002/test')).toBe(true);
    expect(service.isLoading().size).toBe(1);
  });

  it('should set loading to false for a request', () => {
    service.setLoading('GET-http://localhost:3002/test', true);
    service.setLoading('GET-http://localhost:3002/test', false);
    expect(service.getLoadingState('GET-http://localhost:3002/test')).toBe(false);
    expect(service.isLoading().size).toBe(0);
  });

  it('should handle multiple concurrent requests', () => {
    service.setLoading('GET-http://localhost:3002/products', true);
    service.setLoading('POST-http://localhost:3002/products', true);
    service.setLoading('PUT-http://localhost:3002/products/1', true);

    expect(service.isLoading().size).toBe(3);
    expect(service.getLoadingState('GET-http://localhost:3002/products')).toBe(true);
    expect(service.getLoadingState('POST-http://localhost:3002/products')).toBe(true);
    expect(service.getLoadingState('PUT-http://localhost:3002/products/1')).toBe(true);
  });

  it('should remove request when set to false', () => {
    service.setLoading('GET-http://localhost:3002/test', true);
    service.setLoading('POST-http://localhost:3002/test', true);

    expect(service.isLoading().size).toBe(2);

    service.setLoading('GET-http://localhost:3002/test', false);

    expect(service.isLoading().size).toBe(1);
    expect(service.getLoadingState('GET-http://localhost:3002/test')).toBe(false);
    expect(service.getLoadingState('POST-http://localhost:3002/test')).toBe(true);
  });

  it('should return false for non-existent request key', () => {
    expect(service.getLoadingState('NON-EXISTENT-KEY')).toBe(false);
  });

  it('should handle setting false for non-existent key', () => {
    service.setLoading('NON-EXISTENT-KEY', false);
    expect(service.isLoading().size).toBe(0);
    expect(service.getLoadingState('NON-EXISTENT-KEY')).toBe(false);
  });

  it('should maintain readonly signal for isLoading', () => {
    const isLoadingSignal = service.isLoading;
    expect(isLoadingSignal).toBeDefined();

    expect(typeof isLoadingSignal).toBe('function');
  });
});
