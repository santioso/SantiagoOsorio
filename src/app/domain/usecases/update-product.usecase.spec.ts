import { TestBed } from '@angular/core/testing';
import { UpdateProductUseCase } from './update-product.usecase';
import { ProductRepository } from '../repositories/product.repository';
import { of, throwError } from 'rxjs';
import { Product } from '../models/product.model';

describe('UpdateProductUseCase', () => {
  let useCase: UpdateProductUseCase;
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
      updateProduct: jest.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        UpdateProductUseCase,
        { provide: ProductRepository, useValue: mockProductRepository }
      ]
    });

    useCase = TestBed.inject(UpdateProductUseCase);
  });

  it('should be created', () => {
    expect(useCase).toBeTruthy();
  });

  it('should update a product successfully', (done) => {
    mockProductRepository.updateProduct.mockReturnValue(of(mockProduct));

    useCase.execute(mockProduct).subscribe({
      next: (product) => {
        expect(product).toEqual(mockProduct);
        expect(mockProductRepository.updateProduct).toHaveBeenCalledWith(mockProduct);
        done();
      },
      error: () => {
        done.fail('Should not fail');
      }
    });
  });

  it('should handle error when updating a product fails', (done) => {
    const error = new Error('Update failed');
    mockProductRepository.updateProduct.mockReturnValue(throwError(() => error));

    useCase.execute(mockProduct).subscribe({
      next: () => {
        done.fail('Should fail');
      },
      error: (err) => {
        expect(err).toBe(error);
        expect(mockProductRepository.updateProduct).toHaveBeenCalledWith(mockProduct);
        done();
      }
    });
  });
});
