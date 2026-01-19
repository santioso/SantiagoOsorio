import { TestBed } from '@angular/core/testing';
import { GetProductsUseCase } from './get-products.usecase';
import { ProductRepository } from '../repositories/product.repository';
import { of, throwError } from 'rxjs';
import { Product } from '../models/product.model';

describe('GetProductsUseCase', () => {
  let useCase: GetProductsUseCase;
  let mockProductRepository: any;

  const mockProducts: Product[] = [{
    id: '1',
    name: 'Test Product',
    description: 'Description',
    logo: 'logo.png',
    date_release: new Date(),
    date_revision: new Date()
  }];

  beforeEach(() => {
    mockProductRepository = {
      getProducts: jest.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        GetProductsUseCase,
        { provide: ProductRepository, useValue: mockProductRepository }
      ]
    });

    useCase = TestBed.inject(GetProductsUseCase);
  });

  it('should be created', () => {
    expect(useCase).toBeTruthy();
  });

  it('should return products successfully', (done) => {
    mockProductRepository.getProducts.mockReturnValue(of(mockProducts));

    useCase.execute().subscribe({
      next: (products) => {
        expect(products).toEqual(mockProducts);
        expect(mockProductRepository.getProducts).toHaveBeenCalled();
        done();
      },
      error: () => {
        done.fail('Should not fail');
      }
    });
  });

  it('should handle error when getting products fails', (done) => {
    const error = new Error('Fetch failed');
    mockProductRepository.getProducts.mockReturnValue(throwError(() => error));

    useCase.execute().subscribe({
      next: () => {
        done.fail('Should fail');
      },
      error: (err) => {
        expect(err).toBe(error);
        expect(mockProductRepository.getProducts).toHaveBeenCalled();
        done();
      }
    });
  });
});
