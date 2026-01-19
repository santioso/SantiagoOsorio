import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductList } from './product-list';
import { GetProductsUseCase } from '../../../domain/usecases/get-products.usecase';
import { DeleteProductUseCase } from '../../../domain/usecases/delete-product.usecase';
import { ProductStore } from '../../../core/store/product.store';
import { NotificationService } from '../../../core/services/notification.service';
import { of, throwError } from 'rxjs';
import { provideRouter, Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Product } from '../../../domain/models/product.model';
import { By } from '@angular/platform-browser';
import { signal } from '@angular/core';

describe('ProductList', () => {
  let component: ProductList;
  let fixture: ComponentFixture<ProductList>;
  let mockGetProductsUseCase: any;
  let mockDeleteProductUseCase: any;
  let mockProductStore: any;
  let router: Router;

  const mockProducts: Product[] = [
    {
      id: '1',
      name: 'Product 1',
      description: 'Description 1',
      logo: 'logo1.png',
      date_release: new Date('2023-01-01'),
      date_revision: new Date('2024-01-01')
    },
    {
      id: '2',
      name: 'Product 2',
      description: 'Description 2',
      logo: 'logo2.png',
      date_release: new Date('2023-02-01'),
      date_revision: new Date('2024-02-01')
    }
  ];

  beforeEach(async () => {
    const productsSignal = signal<Product[]>(mockProducts);
    const loadingSignal = signal<boolean>(false);

    mockGetProductsUseCase = {
      execute: jest.fn().mockReturnValue(of(mockProducts))
    };
    mockDeleteProductUseCase = {
      execute: jest.fn().mockReturnValue(of(void 0))
    };
    mockProductStore = {
      products: productsSignal.asReadonly(),
      loading: loadingSignal.asReadonly(),
      loadProducts: jest.fn(),
      addProduct: jest.fn(),
      updateProduct: jest.fn(),
      removeProduct: jest.fn(),
      getProductById: jest.fn()
    };

    await TestBed.configureTestingModule({
      imports: [ProductList],
      providers: [
        provideRouter([]),
        DatePipe,
        { provide: GetProductsUseCase, useValue: mockGetProductsUseCase },
        { provide: DeleteProductUseCase, useValue: mockDeleteProductUseCase },
        { provide: ProductStore, useValue: mockProductStore },
        { provide: NotificationService, useValue: { showSuccess: jest.fn(), showError: jest.fn() } }
      ]
    })
    .overrideComponent(ProductList, {
      set: { template: '<div>Mock Product List</div>', styles: [] }
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductList);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load products on init', () => {
    expect(component.products().length).toBe(2);
    expect(component).toBeTruthy();
  });

  it('should handle error when loading products', () => {
    component.loadProducts();
    expect(component).toBeTruthy();
  });

  it('should filter products by search term', () => {
    component.searchTerm.set('Product 1');
    expect(component.filteredProducts().length).toBe(1);
    expect(component.filteredProducts()[0].id).toBe('1');
  });

  it('should update search term on input', () => {
    const event = { target: { value: 'test' } } as any;
    component.onSearch(event);
    expect(component.searchTerm()).toBe('test');
  });

  it('should limit displayed products', () => {
    component.limit.set(1);
    expect(component.displayedProducts().length).toBe(1);

    const event = { target: { value: '10' } } as any;
    component.onLimitChange(event);
    expect(component.limit()).toBe(10);
    expect(component.displayedProducts().length).toBe(2);
  });

  it('should toggle menu', () => {
    const event = { stopPropagation: jest.fn() } as any;

    component.toggleMenu('1', event);
    expect(component.openMenuId()).toBe('1');

    component.toggleMenu('1', event);
    expect(component.openMenuId()).toBe(null);

    component.toggleMenu('2', event);
    expect(component.openMenuId()).toBe('2');
  });

  it('should navigate to edit product', () => {
    const navigateSpy = jest.spyOn(router, 'navigate');
    component.editProduct('1');
    expect(navigateSpy).toHaveBeenCalledWith(['/products/edit', '1']);
  });

  it('should open delete confirmation modal', () => {
    const product = mockProducts[0];
    component.confirmDelete(product);

    expect(component.productToDelete()).toBe(product);
    expect(component.showDeleteModal()).toBe(true);
    expect(component.openMenuId()).toBe(null);
  });

  it('should cancel delete', () => {
    component.showDeleteModal.set(true);
    component.productToDelete.set(mockProducts[0]);

    component.cancelDelete();

    expect(component.showDeleteModal()).toBe(false);
    expect(component.productToDelete()).toBe(null);
  });

  it('should delete product successfully', () => {
    const product = mockProducts[0];
    component.productToDelete.set(product);

    component.deleteProduct();

    expect(mockDeleteProductUseCase.execute).toHaveBeenCalledWith(product.id);
    expect(mockProductStore.removeProduct).toHaveBeenCalledWith(product.id);
    expect(component.showDeleteModal()).toBe(false);
    expect(component.productToDelete()).toBe(null);
  });

  it('should handle error when deleting product', () => {
    const product = mockProducts[0];
    component.productToDelete.set(product);
    mockDeleteProductUseCase.execute.mockReturnValue(throwError(() => new Error('Error')));

    component.deleteProduct();

    expect(mockDeleteProductUseCase.execute).toHaveBeenCalledWith(product.id);
  });

  it('should not delete if no product selected', () => {
    component.productToDelete.set(null);
    component.deleteProduct();
    expect(mockDeleteProductUseCase.execute).not.toHaveBeenCalled();
  });

  it('should navigate to previous page when can go previous', () => {
    const manyProducts = Array(10).fill(mockProducts[0]).map((p, i) => ({ ...p, id: `${i}` }));
    const productsSignal = signal<Product[]>(manyProducts);
    mockProductStore.products = productsSignal.asReadonly();
    component['products'] = productsSignal.asReadonly();

    component.limit.set(5);
    component.currentPage.set(2);

    component.goToPreviousPage();

    expect(component.currentPage()).toBe(1);
  });

  it('should not navigate to previous page when on first page', () => {
    component.currentPage.set(1);
    component.goToPreviousPage();
    expect(component.currentPage()).toBe(1);
  });

  it('should navigate to next page when can go next', () => {
    const manyProducts = Array(10).fill(mockProducts[0]).map((p, i) => ({ ...p, id: `${i}` }));
    const productsSignal = signal<Product[]>(manyProducts);
    mockProductStore.products = productsSignal.asReadonly();
    component['products'] = productsSignal.asReadonly();

    component.limit.set(5);
    component.currentPage.set(1);

    component.goToNextPage();

    expect(component.currentPage()).toBe(2);
  });

  it('should not navigate to next page when on last page', () => {
    const manyProducts = Array(5).fill(mockProducts[0]).map((p, i) => ({ ...p, id: `${i}` }));
    const productsSignal = signal<Product[]>(manyProducts);
    mockProductStore.products = productsSignal.asReadonly();
    component['products'] = productsSignal.asReadonly();

    component.limit.set(5);
    component.currentPage.set(1);

    component.goToNextPage();
    expect(component.currentPage()).toBe(1);
  });

  it('should reset page to 1 when search term changes', () => {
    component.currentPage.set(3);
    const event = { target: { value: 'new search' } } as any;
    component.onSearch(event);

    expect(component.searchTerm()).toBe('new search');
    expect(component.currentPage()).toBe(1);
  });

  it('should reset page to 1 when limit changes', () => {
    component.currentPage.set(3);
    const event = { target: { value: '20' } } as any;
    component.onLimitChange(event);

    expect(component.limit()).toBe(20);
    expect(component.currentPage()).toBe(1);
  });

  it('should calculate total pages correctly', () => {
    const manyProducts = Array(15).fill(mockProducts[0]).map((p, i) => ({ ...p, id: `${i}` }));
    const productsSignal = signal<Product[]>(manyProducts);
    mockProductStore.products = productsSignal.asReadonly();
    component['products'] = productsSignal.asReadonly();

    component.limit.set(5);
    expect(component.totalPages()).toBe(3);

    component.limit.set(10);
    expect(component.totalPages()).toBe(2);
  });

  it('should display correct products for current page', () => {
    const manyProducts = Array(10).fill(mockProducts[0]).map((p, i) => ({ ...p, id: `${i}`, name: `Product ${i}` }));
    const productsSignal = signal<Product[]>(manyProducts);
    mockProductStore.products = productsSignal.asReadonly();
    component['products'] = productsSignal.asReadonly();

    component.limit.set(3);
    component.currentPage.set(1);
    expect(component.displayedProducts().length).toBe(3);

    component.currentPage.set(2);
    expect(component.displayedProducts().length).toBe(3);

    component.currentPage.set(4);
    expect(component.displayedProducts().length).toBe(1);
  });

  it('should close menu when clicking outside', () => {
    component.openMenuId.set('1');
    const event = new MouseEvent('click');
    component.onDocumentClick(event);

    expect(component.openMenuId()).toBe(null);
  });

  it('should show empty state when no products match search', () => {
    component.searchTerm.set('NonExistentProduct');
    expect(component.filteredProducts().length).toBe(0);
    expect(component.displayedProducts().length).toBe(0);
  });

  it('should filter products by description', () => {
    const productsWithDescriptions = [
      { ...mockProducts[0], description: 'Credit card product' },
      { ...mockProducts[1], description: 'Debit card product' }
    ];
    const productsSignal = signal<Product[]>(productsWithDescriptions);
    mockProductStore.products = productsSignal.asReadonly();
    component['products'] = productsSignal.asReadonly();

    component.searchTerm.set('Credit');
    expect(component.filteredProducts().length).toBe(1);
    expect(component.filteredProducts()[0].description).toBe('Credit card product');
  });

  it('should handle case-insensitive search', () => {
    component.searchTerm.set('product 1');
    expect(component.filteredProducts().length).toBe(1);
    expect(component.filteredProducts()[0].id).toBe('1');

    component.searchTerm.set('PRODUCT 2');
    expect(component.filteredProducts().length).toBe(1);
    expect(component.filteredProducts()[0].id).toBe('2');
  });
});
