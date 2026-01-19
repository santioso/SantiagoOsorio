import { TestBed } from '@angular/core/testing';
import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  let service: NotificationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NotificationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should show success notification', () => {
    service.showSuccess('Test success message');
    const notifications = service.notifications$();
    
    expect(notifications.length).toBe(1);
    expect(notifications[0].type).toBe('success');
    expect(notifications[0].message).toBe('Test success message');
    expect(notifications[0].id).toBeDefined();
  });

  it('should show error notification', () => {
    service.showError('Test error message');
    const notifications = service.notifications$();
    
    expect(notifications.length).toBe(1);
    expect(notifications[0].type).toBe('error');
    expect(notifications[0].message).toBe('Test error message');
  });

  it('should show warning notification', () => {
    service.showWarning('Test warning message');
    const notifications = service.notifications$();
    
    expect(notifications.length).toBe(1);
    expect(notifications[0].type).toBe('warning');
    expect(notifications[0].message).toBe('Test warning message');
  });

  it('should show info notification', () => {
    service.showInfo('Test info message');
    const notifications = service.notifications$();
    
    expect(notifications.length).toBe(1);
    expect(notifications[0].type).toBe('info');
    expect(notifications[0].message).toBe('Test info message');
  });

  it('should remove notification by id', () => {
    service.showSuccess('Message 1');
    service.showError('Message 2');
    
    const notifications = service.notifications$();
    expect(notifications.length).toBe(2);
    
    service.removeNotification(notifications[0].id);
    
    const updatedNotifications = service.notifications$();
    expect(updatedNotifications.length).toBe(1);
    expect(updatedNotifications[0].message).toBe('Message 2');
  });

  it('should clear all notifications', () => {
    service.showSuccess('Message 1');
    service.showError('Message 2');
    service.showWarning('Message 3');
    
    expect(service.notifications$().length).toBe(3);
    
    service.clearAll();
    
    expect(service.notifications$().length).toBe(0);
  });

  it('should auto-remove notification after duration', () => {
    jest.useFakeTimers();
    
    service.showInfo('Auto remove message', 1000);
    expect(service.notifications$().length).toBe(1);
    
    jest.advanceTimersByTime(1000);
    
    expect(service.notifications$().length).toBe(0);
    
    jest.useRealTimers();
  });
});
