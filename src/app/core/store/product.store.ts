import { Injectable, signal, computed, inject } from '@angular/core';
import { Product } from '../../domain/models/product.model';
import { GetProductsUseCase } from '../../domain/usecases/get-products.usecase';
import { NotificationService } from '../services/notification.service';
import { PRODUCT_NOTIFICATION_MESSAGES } from '../constants/product.constants';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DestroyRef } from '@angular/core';

export interface ProductState {
  products: Product[];
  loading: boolean;
  error: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class ProductStore {
  private getProductsUseCase = inject(GetProductsUseCase);
  private notificationService = inject(NotificationService);
  private destroyRef = inject(DestroyRef);

  private productsSignal = signal<Product[]>([]);
  private loadingSignal = signal<boolean>(false);
  private errorSignal = signal<string | null>(null);

  readonly products = this.productsSignal.asReadonly();
  readonly loading = this.loadingSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();

  readonly productsCount = computed(() => this.productsSignal().length);
  readonly hasProducts = computed(() => this.productsCount() > 0);

  getProductById(id: string): Product | undefined {
    return this.productsSignal().find(p => p.id === id);
  }

  loadProducts(): void {
    if (this.loadingSignal()) {
      return;
    }

    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    this.getProductsUseCase
      .execute()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (products) => {
          this.productsSignal.set(products);
          this.loadingSignal.set(false);
        },
        error: (error) => {
          this.errorSignal.set(error.message || 'Error al cargar productos');
          this.loadingSignal.set(false);
          this.notificationService.showError(PRODUCT_NOTIFICATION_MESSAGES.LOAD_ERROR);
        }
      });
  }

  updateProduct(product: Product): void {
    this.productsSignal.update(products => {
      const index = products.findIndex(p => p.id === product.id);
      if (index !== -1) {
        const updated = [...products];
        updated[index] = product;
        return updated;
      }
      return products;
    });
  }

  addProduct(product: Product): void {
    this.productsSignal.update(products => [...products, product]);
  }

  removeProduct(id: string): void {
    this.productsSignal.update(products => products.filter(p => p.id !== id));
  }

  reset(): void {
    this.productsSignal.set([]);
    this.loadingSignal.set(false);
    this.errorSignal.set(null);
  }
}
