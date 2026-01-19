import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class LoadingService {
  private loadingRequests = signal<Set<string>>(new Set());

  readonly isLoading = this.loadingRequests.asReadonly();

  setLoading(key: string, loading: boolean): void {
    this.loadingRequests.update(requests => {
      const newRequests = new Set(requests);
      if (loading) {
        newRequests.add(key);
      } else {
        newRequests.delete(key);
      }
      return newRequests;
    });
  }

  getLoadingState(key: string): boolean {
    return this.loadingRequests().has(key);
  }
}
