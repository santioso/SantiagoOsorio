import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ProductImplementationRepository } from './product-implementation.repository';
import { Product } from '../../domain/models/product.model';
import { environment } from '../../../environments/environment';

describe('ProductImplementationRepository', () => {
  let repository: ProductImplementationRepository;
  let httpMock: HttpTestingController;
  const apiUrl = `${environment.apiUrl}/products`;

  const mockProduct: Product = {
    id: 'test-id',
    name: 'Test Product',
    description: 'Test Description',
    logo: 'test-logo.png',
    date_release: new Date('2024-01-01'),
    date_revision: new Date('2025-01-01')
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProductImplementationRepository]
    });

    repository = TestBed.inject(ProductImplementationRepository);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(repository).toBeTruthy();
  });

  describe('getProducts', () => {
    it('should return products array', (done) => {
      const mockResponse = { data: [mockProduct] };

      repository.getProducts().subscribe({
        next: (products) => {
          expect(products).toEqual([mockProduct]);
          done();
        }
      });

      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });
  });

  describe('createProduct', () => {
    it('should create a product', (done) => {
      const mockResponse = { message: 'Product added successfully', data: mockProduct };

      repository.createProduct(mockProduct).subscribe({
        next: (product) => {
          expect(product).toEqual(mockProduct);
          done();
        }
      });

      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(mockProduct);
      req.flush(mockResponse);
    });
  });

  describe('updateProduct', () => {
    it('should update a product', (done) => {
      const updatedProduct = { ...mockProduct, name: 'Updated Name' };
      const mockResponse = { message: 'Product updated successfully', data: updatedProduct };

      repository.updateProduct(updatedProduct).subscribe({
        next: (product) => {
          expect(product).toEqual(updatedProduct);
          done();
        }
      });

      const req = httpMock.expectOne(`${apiUrl}/${mockProduct.id}`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(updatedProduct);
      req.flush(mockResponse);
    });
  });

  describe('deleteProduct', () => {
    it('should delete a product', (done) => {
      repository.deleteProduct(mockProduct.id).subscribe({
        next: () => {
          done();
        }
      });

      const req = httpMock.expectOne(`${apiUrl}/${mockProduct.id}`);
      expect(req.request.method).toBe('DELETE');
      req.flush({ message: 'Product removed successfully' });
    });
  });

  describe('verifyProduct', () => {
    it('should return true if product exists', (done) => {
      repository.verifyProduct(mockProduct.id).subscribe({
        next: (exists) => {
          expect(exists).toBe(true);
          done();
        }
      });

      const req = httpMock.expectOne(`${apiUrl}/verification/${mockProduct.id}`);
      expect(req.request.method).toBe('GET');
      req.flush(true);
    });

    it('should return false if product does not exist', (done) => {
      repository.verifyProduct('non-existent').subscribe({
        next: (exists) => {
          expect(exists).toBe(false);
          done();
        }
      });

      const req = httpMock.expectOne(`${apiUrl}/verification/non-existent`);
      expect(req.request.method).toBe('GET');
      req.flush(false);
    });
  });
});
