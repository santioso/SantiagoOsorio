import { TestBed } from '@angular/core/testing';
import { DeleteProductUseCase } from './delete-product.usecase';
import { ProductRepository } from '../repositories/product.repository';
import { of, throwError } from 'rxjs';

describe('DeleteProductUseCase', () => {
  let useCase: DeleteProductUseCase;
  let mockProductRepository: any;

  const productId = '1';

  beforeEach(() => {
    mockProductRepository = {
      deleteProduct: jest.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        DeleteProductUseCase,
        { provide: ProductRepository, useValue: mockProductRepository }
      ]
    });

    useCase = TestBed.inject(DeleteProductUseCase);
  });

  it('should be created', () => {
    expect(useCase).toBeTruthy();
  });

  it('should delete a product successfully', (done) => {
    mockProductRepository.deleteProduct.mockReturnValue(of(void 0));

    useCase.execute(productId).subscribe({
      next: () => {
        expect(mockProductRepository.deleteProduct).toHaveBeenCalledWith(productId);
        done();
      },
      error: () => {
        done.fail('Should not fail');
      }
    });
  });

  it('should handle error when deleting a product fails', (done) => {
    const error = new Error('Deletion failed');
    mockProductRepository.deleteProduct.mockReturnValue(throwError(() => error));

    useCase.execute(productId).subscribe({
      next: () => {
        done.fail('Should fail');
      },
      error: (err) => {
        expect(err).toBe(error);
        expect(mockProductRepository.deleteProduct).toHaveBeenCalledWith(productId);
        done();
      }
    });
  });
});
