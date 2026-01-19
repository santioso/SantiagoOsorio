import { TestBed } from '@angular/core/testing';
import { VerifyProductUseCase } from './verify-product.usecase';
import { ProductRepository } from '../repositories/product.repository';
import { of, throwError } from 'rxjs';

describe('VerifyProductUseCase', () => {
  let useCase: VerifyProductUseCase;
  let mockProductRepository: any;

  const productId = '1';

  beforeEach(() => {
    mockProductRepository = {
      verifyProduct: jest.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        VerifyProductUseCase,
        { provide: ProductRepository, useValue: mockProductRepository }
      ]
    });

    useCase = TestBed.inject(VerifyProductUseCase);
  });

  it('should be created', () => {
    expect(useCase).toBeTruthy();
  });

  it('should verify product existence successfully (true)', (done) => {
    mockProductRepository.verifyProduct.mockReturnValue(of(true));

    useCase.execute(productId).subscribe({
      next: (exists) => {
        expect(exists).toBe(true);
        expect(mockProductRepository.verifyProduct).toHaveBeenCalledWith(productId);
        done();
      },
      error: () => {
        done.fail('Should not fail');
      }
    });
  });

  it('should verify product existence successfully (false)', (done) => {
    mockProductRepository.verifyProduct.mockReturnValue(of(false));

    useCase.execute(productId).subscribe({
      next: (exists) => {
        expect(exists).toBe(false);
        expect(mockProductRepository.verifyProduct).toHaveBeenCalledWith(productId);
        done();
      },
      error: () => {
        done.fail('Should not fail');
      }
    });
  });

  it('should handle error when verification fails', (done) => {
    const error = new Error('Verification failed');
    mockProductRepository.verifyProduct.mockReturnValue(throwError(() => error));

    useCase.execute(productId).subscribe({
      next: () => {
        done.fail('Should fail');
      },
      error: (err) => {
        expect(err).toBe(error);
        expect(mockProductRepository.verifyProduct).toHaveBeenCalledWith(productId);
        done();
      }
    });
  });
});
