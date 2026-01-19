import { Component, OnInit, signal, inject, computed, DestroyRef, HostListener } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DeleteProductUseCase } from '../../../domain/usecases/delete-product.usecase';
import { ProductStore } from '../../../core/store/product.store';
import { NotificationService } from '../../../core/services/notification.service';
import { PRODUCT_LIMITS, PRODUCT_NOTIFICATION_MESSAGES } from '../../../core/constants/product.constants';
import { ProductListSkeleton } from '../../../core/components/skeletons/product-list-skeleton/product-list-skeleton';
import { Product } from '../../../domain/models/product.model';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, DatePipe, RouterLink, ProductListSkeleton],
  templateUrl: './product-list.html',
  styleUrl: './product-list.scss'
})
export class ProductList implements OnInit {
  searchTerm = signal<string>('');
  limit = signal<number>(PRODUCT_LIMITS[0]);
  currentPage = signal<number>(1);
  openMenuId = signal<string | null>(null);
  showDeleteModal = signal(false);
  productToDelete = signal<Product | null>(null);
  showSkeleton = signal<boolean>(true);

  private readonly productStore = inject(ProductStore);
  private readonly deleteProductUseCase = inject(DeleteProductUseCase);
  private readonly notificationService = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  products = this.productStore.products;
  isLoading = this.productStore.loading;

  private readonly SKELETON_DELAY_MS = 2000;

  filteredProducts = computed(() => {
    const term = this.searchTerm().toLowerCase();
    return this.products().filter(product =>
      product.name.toLowerCase().includes(term) ||
      product.description.toLowerCase().includes(term)
    );
  });

  totalPages = computed(() => {
    return Math.ceil(this.filteredProducts().length / this.limit()) || 1;
  });

  displayedProducts = computed(() => {
    const start = (this.currentPage() - 1) * this.limit();
    const end = start + this.limit();
    return this.filteredProducts().slice(start, end);
  });

  productLimits = PRODUCT_LIMITS;

  canGoPrevious = computed(() => this.currentPage() > 1);
  canGoNext = computed(() => this.currentPage() < this.totalPages());

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    if (this.openMenuId() !== null) {
      this.openMenuId.set(null);
    }
  }

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.showSkeleton.set(true);

    setTimeout(() => {
      this.productStore.loadProducts();

      const checkInterval = setInterval(() => {
        if (!this.productStore.loading()) {
          this.showSkeleton.set(false);
          clearInterval(checkInterval);
        }
      }, 100);
    }, this.SKELETON_DELAY_MS);
  }

  onSearch(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchTerm.set(target.value);
    this.currentPage.set(1);
  }

  onLimitChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.limit.set(Number(target.value));
    this.currentPage.set(1);
  }

  goToPreviousPage(): void {
    if (this.canGoPrevious()) {
      this.currentPage.set(this.currentPage() - 1);
    }
  }

  goToNextPage(): void {
    if (this.canGoNext()) {
      this.currentPage.set(this.currentPage() + 1);
    }
  }

  toggleMenu(id: string, event: Event): void {
    event.stopPropagation();
    if (this.openMenuId() === id) {
      this.openMenuId.set(null);
    } else {
      this.openMenuId.set(id);
    }
  }

  editProduct(id: string): void {
    this.router.navigate(['/products/edit', id]);
  }

  confirmDelete(product: Product): void {
    this.productToDelete.set(product);
    this.showDeleteModal.set(true);
    this.openMenuId.set(null);
  }

  cancelDelete(): void {
    this.showDeleteModal.set(false);
    this.productToDelete.set(null);
  }

  deleteProduct(): void {
    const product = this.productToDelete();
    if (product) {
      this.deleteProductUseCase
        .execute(product.id)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: () => {
            this.productStore.removeProduct(product.id);
            this.showDeleteModal.set(false);
            this.productToDelete.set(null);
            this.notificationService.showSuccess(PRODUCT_NOTIFICATION_MESSAGES.DELETED_SUCCESS);
          },
          error: () => {
            this.showDeleteModal.set(false);
          }
        });
    }
  }
}
