import { TestBed } from '@angular/core/testing';
import { HttpRequest, HttpErrorResponse } from '@angular/common/http';
import { errorInterceptor } from './error.interceptor';
import { NotificationService } from '../services/notification.service';
import { throwError } from 'rxjs';

describe('ErrorInterceptor', () => {
  let notificationService: jest.Mocked<NotificationService>;

  beforeEach(() => {
    notificationService = {
      showError: jest.fn(),
      showSuccess: jest.fn(),
      showWarning: jest.fn(),
      showInfo: jest.fn(),
      notifications$: { asReadonly: jest.fn() } as any,
      removeNotification: jest.fn(),
      clearAll: jest.fn()
    } as any;

    TestBed.configureTestingModule({
      providers: [
        { provide: NotificationService, useValue: notificationService }
      ]
    });
  });

  it('should handle 400 error', (done) => {
    TestBed.runInInjectionContext(() => {
      const req = new HttpRequest('GET', 'http://localhost:3002/test');
      const errorResponse = new HttpErrorResponse({
        status: 400,
        statusText: 'Bad Request',
        error: { message: 'Bad Request' }
      });

      const next = jest.fn().mockReturnValue(throwError(() => errorResponse));

      errorInterceptor(req, next).subscribe({
        next: () => fail('should have failed'),
        error: () => {
          expect(notificationService.showError).toHaveBeenCalled();
          done();
        }
      });
    });
  });

  it('should handle 404 error', (done) => {
    TestBed.runInInjectionContext(() => {
      const req = new HttpRequest('GET', 'http://localhost:3002/test');
      const errorResponse = new HttpErrorResponse({
        status: 404,
        statusText: 'Not Found'
      });

      const next = jest.fn().mockReturnValue(throwError(() => errorResponse));

      errorInterceptor(req, next).subscribe({
        next: () => fail('should have failed'),
        error: () => {
          expect(notificationService.showError).toHaveBeenCalledWith('Recurso no encontrado');
          done();
        }
      });
    });
  });

  it('should handle 500 error', (done) => {
    TestBed.runInInjectionContext(() => {
      const req = new HttpRequest('GET', 'http://localhost:3002/test');
      const errorResponse = new HttpErrorResponse({
        status: 500,
        statusText: 'Internal Server Error'
      });

      const next = jest.fn().mockReturnValue(throwError(() => errorResponse));

      errorInterceptor(req, next).subscribe({
        next: () => fail('should have failed'),
        error: () => {
          expect(notificationService.showError).toHaveBeenCalled();
          done();
        }
      });
    });
  });

  it('should handle network error (status 0)', (done) => {
    TestBed.runInInjectionContext(() => {
      const req = new HttpRequest('GET', 'http://localhost:3002/test');
      const errorResponse = new HttpErrorResponse({
        status: 0,
        statusText: 'Unknown Error',
        error: new ProgressEvent('Network error')
      });

      const next = jest.fn().mockReturnValue(throwError(() => errorResponse));

      errorInterceptor(req, next).subscribe({
        next: () => fail('should have failed'),
        error: () => {
          expect(notificationService.showError).toHaveBeenCalledWith('No se pudo conectar con el servidor. Verifica tu conexión');
          done();
        }
      });
    });
  });

  it('should handle 401 unauthorized error', (done) => {
    TestBed.runInInjectionContext(() => {
      const req = new HttpRequest('GET', 'http://localhost:3002/test');
      const errorResponse = new HttpErrorResponse({
        status: 401,
        statusText: 'Unauthorized'
      });

      const next = jest.fn().mockReturnValue(throwError(() => errorResponse));

      errorInterceptor(req, next).subscribe({
        next: () => fail('should have failed'),
        error: () => {
          expect(notificationService.showError).toHaveBeenCalledWith('No autorizado. Por favor, inicia sesión.');
          done();
        }
      });
    });
  });

  it('should handle 403 forbidden error', (done) => {
    TestBed.runInInjectionContext(() => {
      const req = new HttpRequest('GET', 'http://localhost:3002/test');
      const errorResponse = new HttpErrorResponse({
        status: 403,
        statusText: 'Forbidden'
      });

      const next = jest.fn().mockReturnValue(throwError(() => errorResponse));

      errorInterceptor(req, next).subscribe({
        next: () => fail('should have failed'),
        error: () => {
          expect(notificationService.showError).toHaveBeenCalledWith('No tienes permisos para realizar esta acción');
          done();
        }
      });
    });
  });

  it('should handle 409 conflict error', (done) => {
    TestBed.runInInjectionContext(() => {
      const req = new HttpRequest('POST', 'http://localhost:3002/test', {});
      const errorResponse = new HttpErrorResponse({
        status: 409,
        statusText: 'Conflict',
        error: { message: 'El producto ya existe' }
      });

      const next = jest.fn().mockReturnValue(throwError(() => errorResponse));

      errorInterceptor(req, next).subscribe({
        next: () => fail('should have failed'),
        error: () => {
          expect(notificationService.showError).toHaveBeenCalledWith('El producto ya existe');
          done();
        }
      });
    });
  });

  it('should handle 409 conflict error without message', (done) => {
    TestBed.runInInjectionContext(() => {
      const req = new HttpRequest('POST', 'http://localhost:3002/test', {});
      const errorResponse = new HttpErrorResponse({
        status: 409,
        statusText: 'Conflict'
      });

      const next = jest.fn().mockReturnValue(throwError(() => errorResponse));

      errorInterceptor(req, next).subscribe({
        next: () => fail('should have failed'),
        error: () => {
          expect(notificationService.showError).toHaveBeenCalledWith('Conflicto: El recurso ya existe');
          done();
        }
      });
    });
  });

  it('should handle client-side error (ErrorEvent)', (done) => {
    TestBed.runInInjectionContext(() => {
      const req = new HttpRequest('GET', 'http://localhost:3002/test');
      const errorEvent = new ErrorEvent('Network error', {
        message: 'Failed to fetch'
      });
      const errorResponse = new HttpErrorResponse({
        error: errorEvent
      });

      const next = jest.fn().mockReturnValue(throwError(() => errorResponse));

      errorInterceptor(req, next).subscribe({
        next: () => fail('should have failed'),
        error: () => {
          expect(notificationService.showError).toHaveBeenCalledWith('Error: Failed to fetch');
          done();
        }
      });
    });
  });

  it('should handle error with message in error object', (done) => {
    TestBed.runInInjectionContext(() => {
      const req = new HttpRequest('GET', 'http://localhost:3002/test');
      const errorResponse = new HttpErrorResponse({
        status: 500,
        statusText: 'Internal Server Error',
        error: { message: 'Custom error message' }
      });

      const next = jest.fn().mockReturnValue(throwError(() => errorResponse));

      errorInterceptor(req, next).subscribe({
        next: () => fail('should have failed'),
        error: () => {
          expect(notificationService.showError).toHaveBeenCalledWith('Error interno del servidor. Por favor, inténtalo más tarde');
          done();
        }
      });
    });
  });

  it('should handle error with message property but no error.message', (done) => {
    TestBed.runInInjectionContext(() => {
      const req = new HttpRequest('GET', 'http://localhost:3002/test');
      const errorResponse = new HttpErrorResponse({
        status: 503,
        statusText: 'Service Unavailable'
      });
      Object.defineProperty(errorResponse, 'message', {
        value: 'Error message from HttpErrorResponse',
        writable: true
      });

      const next = jest.fn().mockReturnValue(throwError(() => errorResponse));

      errorInterceptor(req, next).subscribe({
        next: () => fail('should have failed'),
        error: () => {
          expect(notificationService.showError).toHaveBeenCalledWith('Error message from HttpErrorResponse');
          done();
        }
      });
    });
  });

  it('should handle unknown error status', (done) => {
    TestBed.runInInjectionContext(() => {
      const req = new HttpRequest('GET', 'http://localhost:3002/test');
      const errorResponse = new HttpErrorResponse({
        status: 503,
        statusText: 'Service Unavailable'
      });

      const next = jest.fn().mockReturnValue(throwError(() => errorResponse));

      errorInterceptor(req, next).subscribe({
        next: () => fail('should have failed'),
        error: () => {
          expect(notificationService.showError).toHaveBeenCalled();
          done();
        }
      });
    });
  });
});
