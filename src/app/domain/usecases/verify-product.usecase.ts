import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ProductRepository } from '../repositories/product.repository';

@Injectable({
  providedIn: 'root'
})
export class VerifyProductUseCase {
  constructor(private productRepository: ProductRepository) {}

  execute(id: string): Observable<boolean> {
    return this.productRepository.verifyProduct(id);
  }
}
