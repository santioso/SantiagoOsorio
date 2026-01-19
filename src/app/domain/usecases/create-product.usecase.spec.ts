import { TestBed } from '@angular/core/testing';
import { CreateProductUseCase } from './create-product.usecase';
import { ProductRepository } from '../repositories/product.repository';
import { of, throwError } from 'rxjs';
import { Product } from '../models/product.model';

describe('CreateProductUseCase', () => {
  let useCase: CreateProductUseCase;
  let mockProductRepository: any;

  const mockProduct: Product = {
    id: '1',
    name: 'Test Product',
    description: 'Description',
    logo: 'logo.png',
    date_release: new Date(),
    date_revision: new Date()
  };

  beforeEach(() => {
    mockProductRepository = {
      createProduct: jest.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        CreateProductUseCase,
        { provide: ProductRepository, useValue: mockProductRepository }
      ]
    });

    useCase = TestBed.inject(CreateProductUseCase);
  });

  it('should be created', () => {
    expect(useCase).toBeTruthy();
  });

  it('should create a product successfully', (done) => {
    mockProductRepository.createProduct.mockReturnValue(of(mockProduct));

    useCase.execute(mockProduct).subscribe({
      next: (product) => {
        expect(product).toEqual(mockProduct);
        expect(mockProductRepository.createProduct).toHaveBeenCalledWith(mockProduct);
        done();
      },
      error: () => {
        done.fail('Should not fail');
      }
    });
  });

  it('should handle error when creating a product fails', (done) => {
    const error = new Error('Creation failed');
    mockProductRepository.createProduct.mockReturnValue(throwError(() => error));

    useCase.execute(mockProduct).subscribe({
      next: () => {
        done.fail('Should fail');
      },
      error: (err) => {
        expect(err).toBe(error);
        expect(mockProductRepository.createProduct).toHaveBeenCalledWith(mockProduct);
        done();
      }
    });
  });
});
