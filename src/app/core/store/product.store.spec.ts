import { TestBed } from '@angular/core/testing';
import { ProductStore } from './product.store';
import { GetProductsUseCase } from '../../domain/usecases/get-products.usecase';
import { NotificationService } from '../services/notification.service';
import { of, throwError } from 'rxjs';
import { Product } from '../../domain/models/product.model';

describe('ProductStore', () => {
  let store: ProductStore;
  let mockGetProductsUseCase: jest.Mocked<GetProductsUseCase>;
  let mockNotificationService: jest.Mocked<NotificationService>;

  const mockProducts: Product[] = [
    {
      id: '1',
      name: 'Product 1',
      description: 'Description 1',
      logo: 'logo1.png',
      date_release: new Date('2024-01-01'),
      date_revision: new Date('2025-01-01')
    },
    {
      id: '2',
      name: 'Product 2',
      description: 'Description 2',
      logo: 'logo2.png',
      date_release: new Date('2024-02-01'),
      date_revision: new Date('2025-02-01')
    }
  ];

  beforeEach(() => {
    mockGetProductsUseCase = {
      execute: jest.fn()
    } as any;

    mockNotificationService = {
      showError: jest.fn(),
      showSuccess: jest.fn()
    } as any;

    TestBed.configureTestingModule({
      providers: [
        ProductStore,
        { provide: GetProductsUseCase, useValue: mockGetProductsUseCase },
        { provide: NotificationService, useValue: mockNotificationService }
      ]
    });

    store = TestBed.inject(ProductStore);
  });

  it('should be created', () => {
    expect(store).toBeTruthy();
  });

  it('should have initial empty products', () => {
    expect(store.products().length).toBe(0);
    expect(store.hasProducts()).toBe(false);
    expect(store.productsCount()).toBe(0);
  });

  it('should load products successfully', (done) => {
    mockGetProductsUseCase.execute.mockReturnValue(of(mockProducts));

    store.loadProducts();

    setTimeout(() => {
      expect(store.products().length).toBe(2);
      expect(store.hasProducts()).toBe(true);
      expect(store.productsCount()).toBe(2);
      expect(store.loading()).toBe(false);
      done();
    }, 100);
  });

  it('should handle error when loading products', (done) => {
    const error = new Error('Load failed');
    mockGetProductsUseCase.execute.mockReturnValue(throwError(() => error));

    store.loadProducts();

    setTimeout(() => {
      expect(store.error()).toBe('Load failed');
      expect(store.loading()).toBe(false);
      expect(mockNotificationService.showError).toHaveBeenCalled();
      done();
    }, 100);
  });

  it('should get product by id', () => {
    store['productsSignal'].set(mockProducts);

    const product = store.getProductById('1');
    expect(product).toEqual(mockProducts[0]);

    const notFound = store.getProductById('999');
    expect(notFound).toBeUndefined();
  });

  it('should update product', () => {
    store['productsSignal'].set(mockProducts);

    const updatedProduct: Product = {
      ...mockProducts[0],
      name: 'Updated Product 1'
    };

    store.updateProduct(updatedProduct);

    const product = store.getProductById('1');
    expect(product?.name).toBe('Updated Product 1');
  });

  it('should add product', () => {
    store['productsSignal'].set([mockProducts[0]]);

    store.addProduct(mockProducts[1]);

    expect(store.products().length).toBe(2);
    expect(store.getProductById('2')).toEqual(mockProducts[1]);
  });

  it('should remove product', () => {
    store['productsSignal'].set(mockProducts);

    store.removeProduct('1');

    expect(store.products().length).toBe(1);
    expect(store.getProductById('1')).toBeUndefined();
    expect(store.getProductById('2')).toBeDefined();
  });

  it('should reset store', () => {
    store['productsSignal'].set(mockProducts);
    store['loadingSignal'].set(true);
    store['errorSignal'].set('Some error');

    store.reset();

    expect(store.products().length).toBe(0);
    expect(store.loading()).toBe(false);
    expect(store.error()).toBeNull();
  });
});
