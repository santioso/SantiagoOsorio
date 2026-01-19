import { Injectable, signal } from '@angular/core';

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notifications = signal<Notification[]>([]);
  readonly notifications$ = this.notifications.asReadonly();

  private defaultDuration = 5000;

  showSuccess(message: string, duration?: number): void {
    this.addNotification({
      type: 'success',
      message,
      duration: duration ?? this.defaultDuration
    });
  }

  showError(message: string, duration?: number): void {
    this.addNotification({
      type: 'error',
      message,
      duration: duration ?? this.defaultDuration
    });
  }

  showWarning(message: string, duration?: number): void {
    this.addNotification({
      type: 'warning',
      message,
      duration: duration ?? this.defaultDuration
    });
  }

  showInfo(message: string, duration?: number): void {
    this.addNotification({
      type: 'info',
      message,
      duration: duration ?? this.defaultDuration
    });
  }

  removeNotification(id: string): void {
    this.notifications.update(notifications =>
      notifications.filter(n => n.id !== id)
    );
  }

  clearAll(): void {
    this.notifications.set([]);
  }

  private addNotification(notification: Omit<Notification, 'id'>): void {
    const id = this.generateId();
    const newNotification: Notification = { ...notification, id };

    this.notifications.update(notifications => [...notifications, newNotification]);

    if (notification.duration && notification.duration > 0) {
      setTimeout(() => {
        this.removeNotification(id);
      }, notification.duration);
    }
  }

  private generateId(): string {
    return `notification-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
